const bcrypt = require('bcryptjs');
const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES, CONTRASENA } = require('../utils/constants');

class UsuariosServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-09 — Crear usuario
  // ----------------------------------------------------------------
  async crearUsuario({ nombre_completo, correo, contrasena, id_rol }) {
    if (!nombre_completo || nombre_completo.trim().length < 3) {
      throw AppError.validacion('El campo "nombre_completo" debe tener al menos 3 caracteres.');
    }
    if (nombre_completo.trim().length > 100) {
      throw AppError.validacion('El campo "nombre_completo" no puede superar 100 caracteres.');
    }

    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      throw AppError.validacion('El campo "correo" debe ser un correo electronico valido.');
    }
    if (correo.length > 100) {
      throw AppError.validacion('El campo "correo" no puede superar 100 caracteres.');
    }

    if (!contrasena || !CONTRASENA.REGEX.test(contrasena)) {
      throw AppError.validacion(
        `La contrasena debe tener entre ${CONTRASENA.MIN} y ${CONTRASENA.MAX} caracteres ` +
        'e incluir al menos una mayuscula, una minuscula, un numero y un caracter especial.'
      );
    }

    if (!id_rol) {
      throw AppError.validacion('El campo "id_rol" es obligatorio.');
    }

    // El rol debe existir y estar activo.
    const roles = await this.db.ejecutarConsulta(
      "SELECT id_rol FROM roles WHERE id_rol = ? AND estado = 'activo' LIMIT 1",
      [id_rol]
    );
    if (roles.length === 0) {
      throw AppError.validacion('El rol seleccionado no existe o no esta activo.');
    }

    // Correo unico (RF-USR-02).
    const dup = await this.db.ejecutarConsulta(
      'SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1',
      [correo]
    );
    if (dup.length > 0) {
      throw AppError.conflicto('El correo ya esta registrado.');
    }

    const hash = await bcrypt.hash(contrasena, 10);

    const result = await this.db.ejecutarConsulta(
      'INSERT INTO usuarios (nombre_completo, correo, contrasena_hash, id_rol) VALUES (?, ?, ?, ?)',
      [nombre_completo.trim(), correo.toLowerCase().trim(), hash, id_rol]
    );

    return this.obtenerUsuarioPorId(result.insertId);
  }

  // ----------------------------------------------------------------
  // HU-10 / HU-11 — Listar y buscar usuarios
  // ----------------------------------------------------------------
  async listarUsuarios({ q, estado, rol, page = LIMITES.PAGINA_DEFECTO, limit = LIMITES.LIMITE_DEFECTO } = {}) {
    const pagina  = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite  = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset  = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (q) {
      condiciones.push('(u.nombre_completo LIKE ? OR u.correo LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (estado) {
      condiciones.push('u.estado = ?');
      params.push(estado);
    }
    if (rol) {
      condiciones.push('r.nombre LIKE ?');
      params.push(`%${rol}%`);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total
         FROM usuarios u
         JOIN roles r ON r.id_rol = u.id_rol
         ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT u.id_usuario, u.nombre_completo, u.correo, r.nombre AS rol,
              u.estado, u.ultimo_acceso, u.created_at
         FROM usuarios u
         JOIN roles r ON r.id_rol = u.id_rol
         ${where}
         ORDER BY u.nombre_completo ASC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total: totales.total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-13 — Detalle de usuario (sin contrasena)
  // ----------------------------------------------------------------
  async obtenerUsuarioPorId(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT u.id_usuario, u.nombre_completo, u.correo, u.id_rol,
              r.nombre AS rol, u.estado, u.observacion,
              u.ultimo_acceso, u.created_at, u.updated_at
         FROM usuarios u
         JOIN roles r ON r.id_rol = u.id_rol
        WHERE u.id_usuario = ? LIMIT 1`,
      [id]
    );

    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un usuario con id ${id}.`);
    }

    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-12 — Editar usuario (solo nombre y rol; correo inmutable)
  // ----------------------------------------------------------------
  async actualizarUsuario(id, { nombre_completo, id_rol, correo }) {
    const actual = await this.obtenerUsuarioPorId(id);

    // El correo no se puede modificar (RF-USR-09 / RN-04).
    if (correo !== undefined && correo !== actual.correo) {
      throw AppError.validacion('El correo de un usuario no puede modificarse.');
    }

    const nuevoNombre = nombre_completo !== undefined ? nombre_completo.trim() : actual.nombre_completo;
    const nuevoRol    = id_rol !== undefined ? id_rol : actual.id_rol;

    if (nuevoNombre.length < 3 || nuevoNombre.length > 100) {
      throw AppError.validacion('El campo "nombre_completo" debe tener entre 3 y 100 caracteres.');
    }

    if (id_rol !== undefined) {
      const roles = await this.db.ejecutarConsulta(
        "SELECT id_rol FROM roles WHERE id_rol = ? AND estado = 'activo' LIMIT 1",
        [nuevoRol]
      );
      if (roles.length === 0) {
        throw AppError.validacion('El rol seleccionado no existe o no esta activo.');
      }
    }

    await this.db.ejecutarConsulta(
      'UPDATE usuarios SET nombre_completo = ?, id_rol = ? WHERE id_usuario = ?',
      [nuevoNombre, nuevoRol, id]
    );

    return this.obtenerUsuarioPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-14 — Cambiar estado (con observacion obligatoria)
  // ----------------------------------------------------------------
  async cambiarEstado(id, { estado, observacion }) {
    if (!['activo', 'inactivo'].includes(estado)) {
      throw AppError.validacion('El estado solo puede ser "activo" o "inactivo".');
    }
    if (!observacion || observacion.trim().length === 0) {
      throw AppError.validacion('La observacion es obligatoria al cambiar el estado del usuario.');
    }
    if (observacion.trim().length > 100) {
      throw AppError.validacion('La observacion no puede superar 100 caracteres.');
    }

    const actual = await this.obtenerUsuarioPorId(id);

    // No inactivar al ultimo administrador activo (FR-USR-13).
    if (estado === 'inactivo') {
      const rolAdmin = await this.db.ejecutarConsulta(
        "SELECT id_rol FROM roles WHERE nombre = 'Administrador' LIMIT 1"
      );
      if (rolAdmin.length > 0 && actual.id_rol === rolAdmin[0].id_rol) {
        const [conteo] = await this.db.ejecutarConsulta(
          "SELECT COUNT(*) AS total FROM usuarios WHERE id_rol = ? AND estado = 'activo' AND id_usuario <> ?",
          [actual.id_rol, id]
        );
        if (conteo.total === 0) {
          throw AppError.conflicto('No es posible inactivar al unico Administrador activo del sistema.');
        }
      }
    }

    await this.db.ejecutarConsulta(
      'UPDATE usuarios SET estado = ?, observacion = ? WHERE id_usuario = ?',
      [estado, observacion.trim(), id]
    );

    return this.obtenerUsuarioPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-15 — Reporte de usuarios
  // ----------------------------------------------------------------
  async reporte({ rol, estado } = {}) {
    const condiciones = [];
    const params = [];

    if (rol) {
      condiciones.push('r.nombre LIKE ?');
      params.push(`%${rol}%`);
    }
    if (estado) {
      condiciones.push('u.estado = ?');
      params.push(estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const filas = await this.db.ejecutarConsulta(
      `SELECT u.id_usuario, u.nombre_completo, u.correo,
              r.nombre AS rol, u.estado, u.created_at, u.ultimo_acceso
         FROM usuarios u
         JOIN roles r ON r.id_rol = u.id_rol
         ${where}
         ORDER BY r.nombre, u.estado, u.nombre_completo`,
      params
    );

    // Totales por estado.
    const totales = filas.reduce((acc, u) => {
      acc[u.estado] = (acc[u.estado] ?? 0) + 1;
      return acc;
    }, {});

    return { filas, totales };
  }
}

module.exports = UsuariosServices;
