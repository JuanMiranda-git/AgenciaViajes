const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const config = require('../config/env');
const { CONTRASENA, LOCKOUT } = require('../utils/constants');

const MENSAJE_CREDENCIALES = 'Correo o contrasena incorrectos.';

class AuthService {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-16 — Iniciar sesion
  // ----------------------------------------------------------------
  async login(correo, contrasena) {
    const usuarios = await this.db.ejecutarConsulta(
      `SELECT u.id_usuario, u.nombre_completo, u.correo, u.contrasena_hash,
              u.id_rol, u.estado, u.intentos_fallidos, u.bloqueado_hasta,
              r.nombre AS rol
         FROM usuarios u
         JOIN roles r ON r.id_rol = u.id_rol
        WHERE u.correo = ?
        LIMIT 1`,
      [correo]
    );

    // Respuesta generica para no revelar si el correo existe.
    if (usuarios.length === 0) {
      throw AppError.noAutorizado(MENSAJE_CREDENCIALES);
    }

    const usuario = usuarios[0];

    // Verificar bloqueo temporal por intentos fallidos (RNF-SEG-05).
    if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > new Date()) {
      const minutos = Math.ceil(
        (new Date(usuario.bloqueado_hasta) - new Date()) / 60000
      );
      throw AppError.tasaExcedida(
        `Demasiados intentos fallidos. La cuenta esta bloqueada por ${minutos} minuto(s) mas.`
      );
    }

    // Verificar contrasena.
    const contrasenaValida = await bcrypt.compare(contrasena, usuario.contrasena_hash);

    if (!contrasenaValida) {
      await this._registrarIntentoFallido(usuario);
      throw AppError.noAutorizado(MENSAJE_CREDENCIALES);
    }

    // Verificar estado de la cuenta.
    if (usuario.estado !== 'activo') {
      throw AppError.noAutorizado('La cuenta no esta activa. Contacta al administrador.');
    }

    // Login exitoso: resetear intentos y actualizar ultimo_acceso.
    await this.db.ejecutarConsulta(
      `UPDATE usuarios
          SET intentos_fallidos = 0,
              bloqueado_hasta   = NULL,
              ultimo_acceso     = NOW()
        WHERE id_usuario = ?`,
      [usuario.id_usuario]
    );

    // Cargar permisos del rol.
    const permisos = await this._cargarPermisos(usuario.id_rol);

    // Registrar en bitacora.
    await this._bitacora(usuario.id_usuario, 'usuarios', usuario.id_usuario, 'LOGIN', 'Inicio de sesion exitoso.');

    const token = this._emitirToken(usuario, permisos);

    return {
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        correo: usuario.correo,
        rol: usuario.rol
      }
    };
  }

  // ----------------------------------------------------------------
  // HU-17 — Cerrar sesion
  // ----------------------------------------------------------------
  async logout(payload) {
    // Insertar el jti en tokens_revocados para invalidar el token.
    const expiraEn = new Date(payload.exp * 1000)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ');

    await this.db.ejecutarConsulta(
      `INSERT IGNORE INTO tokens_revocados (jti, id_usuario, expira_en)
       VALUES (?, ?, ?)`,
      [payload.jti, payload.sub, expiraEn]
    );

    await this._bitacora(payload.sub, 'usuarios', payload.sub, 'LOGOUT', 'Cierre de sesion.');
  }

  // ----------------------------------------------------------------
  // HU-18 — Solicitar recuperacion de contrasena
  // ----------------------------------------------------------------
  async recuperar(correo) {
    const usuarios = await this.db.ejecutarConsulta(
      'SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1',
      [correo]
    );

    // Si no existe, no hacemos nada (respuesta identica al cliente — FR-007).
    if (usuarios.length === 0) return;

    const { id_usuario } = usuarios[0];

    // Invalidar tokens anteriores (FR-008).
    await this.db.ejecutarConsulta(
      'UPDATE tokens_recuperacion SET usado = 1 WHERE id_usuario = ? AND usado = 0',
      [id_usuario]
    );

    // Generar token de un solo uso (32 bytes = 64 hex chars).
    const tokenPlano = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(tokenPlano).digest('hex');
    const expiraEn = new Date(Date.now() + 30 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ');

    await this.db.ejecutarConsulta(
      'INSERT INTO tokens_recuperacion (id_usuario, token_hash, expira_en) VALUES (?, ?, ?)',
      [id_usuario, tokenHash, expiraEn]
    );

    // En produccion se enviaria el correo aqui.
    // Por ahora se registra en consola para pruebas.
    console.info(`[AUTH] Token de recuperacion para usuario ${id_usuario}: ${tokenPlano}`);
  }

  // ----------------------------------------------------------------
  // HU-19 — Restablecer contrasena
  // ----------------------------------------------------------------
  async restablecer(tokenPlano, nuevaContrasena) {
    this._validarPoliticaContrasena(nuevaContrasena);

    const tokenHash = crypto.createHash('sha256').update(tokenPlano).digest('hex');

    const tokens = await this.db.ejecutarConsulta(
      `SELECT t.id_token, t.id_usuario, t.expira_en, t.usado
         FROM tokens_recuperacion t
        WHERE t.token_hash = ?
        LIMIT 1`,
      [tokenHash]
    );

    if (tokens.length === 0 || tokens[0].usado || new Date(tokens[0].expira_en) < new Date()) {
      throw AppError.validacion('El enlace no es valido o ya fue utilizado. Solicita uno nuevo.');
    }

    const { id_token, id_usuario } = tokens[0];
    const hash = await bcrypt.hash(nuevaContrasena, 10);

    // Actualizar contrasena e invalidar el token en una transaccion.
    const conn = await this.db.abrirConexion();
    await conn.beginTransaction();
    try {
      await this.db.ejecutarConsulta(
        'UPDATE usuarios SET contrasena_hash = ? WHERE id_usuario = ?',
        [hash, id_usuario]
      );
      await this.db.ejecutarConsulta(
        'UPDATE tokens_recuperacion SET usado = 1 WHERE id_token = ?',
        [id_token]
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await this.db.cerrarConexion();
    }

    await this._bitacora(id_usuario, 'usuarios', id_usuario, 'UPDATE', 'Contrasena restablecida.');
  }

  // ----------------------------------------------------------------
  // HU-20 — Registro de nuevo cliente
  // ----------------------------------------------------------------
  async registro(datos) {
    const {
      nombre_completo,
      tipo_documento,
      numero_documento,
      correo,
      celular,
      contrasena,
      acepta_tratamiento_datos
    } = datos;

    this._validarPoliticaContrasena(contrasena);

    // Validar tipo_documento.
    const tiposValidos = ['CC', 'CE', 'PAS', 'TI'];
    if (!tiposValidos.includes(tipo_documento)) {
      throw AppError.validacion(`El campo "tipo_documento" solo admite: ${tiposValidos.join(', ')}.`);
    }

    // Validar celular: exactamente 10 digitos.
    if (!/^\d{10}$/.test(celular)) {
      throw AppError.validacion('El campo "celular" debe tener exactamente 10 digitos.');
    }

    // Verificar correo unico.
    const existentes = await this.db.ejecutarConsulta(
      'SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1',
      [correo]
    );
    if (existentes.length > 0) {
      throw AppError.conflicto('Ya existe una cuenta con este correo.');
    }

    // Obtener id del rol Cliente.
    const roles = await this.db.ejecutarConsulta(
      "SELECT id_rol FROM roles WHERE nombre = 'Cliente' LIMIT 1"
    );
    if (roles.length === 0) {
      throw AppError.baseDatos('No se encontro el rol "Cliente" en la base de datos. Contacta al administrador.');
    }
    const id_rol = roles[0].id_rol;

    const hash = await bcrypt.hash(contrasena, 10);
    const fechaAceptacion = acepta_tratamiento_datos
      ? new Date().toISOString().slice(0, 19).replace('T', ' ')
      : null;

    // Crear usuario y ficha de cliente en una transaccion (FR-013).
    const conn = await this.db.abrirConexion();
    await conn.beginTransaction();
    let id_usuario;
    try {
      const resUsuario = await this.db.ejecutarConsulta(
        `INSERT INTO usuarios (nombre_completo, correo, contrasena_hash, id_rol)
         VALUES (?, ?, ?, ?)`,
        [nombre_completo, correo, hash, id_rol]
      );
      id_usuario = resUsuario.insertId;

      await this.db.ejecutarConsulta(
        `INSERT INTO clientes
           (id_usuario, tipo_documento, numero_documento, nombre_completo, correo, celular,
            acepta_tratamiento_datos, fecha_aceptacion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id_usuario,
          tipo_documento,
          numero_documento,
          nombre_completo,
          correo,
          celular,
          acepta_tratamiento_datos ? 1 : 0,
          fechaAceptacion
        ]
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await this.db.cerrarConexion();
    }

    await this._bitacora(id_usuario, 'usuarios', id_usuario, 'CREATE', 'Registro de nuevo cliente.');

    const permisos = await this._cargarPermisos(id_rol);
    const usuarioPayload = { id_usuario, nombre_completo, correo, id_rol };
    const rolRow = roles[0];

    // Cargar nombre del rol para el token.
    const rolData = await this.db.ejecutarConsulta(
      'SELECT nombre FROM roles WHERE id_rol = ? LIMIT 1',
      [id_rol]
    );

    const token = this._emitirToken(
      { id_usuario, nombre_completo, correo, id_rol, rol: rolData[0].nombre },
      permisos
    );

    return {
      token,
      usuario: { id_usuario, nombre_completo, correo, rol: rolData[0].nombre }
    };
  }

  // ----------------------------------------------------------------
  // Helpers privados
  // ----------------------------------------------------------------

  async _registrarIntentoFallido(usuario) {
    const nuevosIntentos = usuario.intentos_fallidos + 1;
    let bloqueadoHasta = null;

    if (nuevosIntentos >= LOCKOUT.MAX_INTENTOS) {
      const fecha = new Date(Date.now() + LOCKOUT.BLOQUEO_MINUTOS * 60 * 1000);
      bloqueadoHasta = fecha.toISOString().slice(0, 19).replace('T', ' ');
    }

    await this.db.ejecutarConsulta(
      `UPDATE usuarios
          SET intentos_fallidos = ?,
              bloqueado_hasta   = ?
        WHERE id_usuario = ?`,
      [nuevosIntentos, bloqueadoHasta, usuario.id_usuario]
    );

    await this._bitacora(
      usuario.id_usuario, 'usuarios', usuario.id_usuario,
      'LOGIN_FALLIDO',
      `Intento ${nuevosIntentos} de ${LOCKOUT.MAX_INTENTOS}.`
    );
  }

  async _cargarPermisos(id_rol) {
    return this.db.ejecutarConsulta(
      `SELECT TRIM(LEADING '/' FROM m.ruta) AS modulo,
              p.puede_ver, p.puede_crear, p.puede_editar, p.puede_cambiar_estado
         FROM permisos p
         JOIN modulos m ON m.id_modulo = p.id_modulo
        WHERE p.id_rol = ? AND p.estado = 'activo' AND m.estado = 'activo'`,
      [id_rol]
    );
  }

  _emitirToken(usuario, permisos) {
    const jti = crypto.randomUUID();
    return jwt.sign(
      {
        sub: usuario.id_usuario,
        jti,
        nombre_completo: usuario.nombre_completo,
        correo: usuario.correo,
        rol: usuario.rol,
        permisos
      },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRA_EN }
    );
  }

  _validarPoliticaContrasena(contrasena) {
    if (!CONTRASENA.REGEX.test(contrasena)) {
      throw AppError.validacion(
        `La contrasena debe tener entre ${CONTRASENA.MIN} y ${CONTRASENA.MAX} caracteres ` +
        'e incluir al menos una mayuscula, una minuscula, un numero y un caracter especial.'
      );
    }
  }

  async _bitacora(id_usuario, tabla, id_registro, accion, descripcion) {
    try {
      await this.db.ejecutarConsulta(
        `INSERT INTO bitacora (id_usuario, tabla_afectada, id_registro, accion, descripcion)
         VALUES (?, ?, ?, ?, ?)`,
        [id_usuario, tabla, id_registro, accion, descripcion]
      );
    } catch {
      // La bitacora es auditoria secundaria; no debe interrumpir el flujo principal.
    }
  }
}

module.exports = AuthService;
