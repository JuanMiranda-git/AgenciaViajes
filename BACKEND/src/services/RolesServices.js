const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class RolesServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-01 — Crear rol
  // ----------------------------------------------------------------
  async crearRol({ nombre, descripcion = null, estado = 'activo' }) {
    this._validarCamposRol({ nombre, descripcion, estado });

    const duplicado = await this.db.ejecutarConsulta(
      'SELECT id_rol FROM roles WHERE LOWER(TRIM(nombre)) = LOWER(TRIM(?)) LIMIT 1',
      [nombre]
    );
    if (duplicado.length > 0) {
      throw AppError.conflicto('Ya existe un rol con ese nombre.');
    }

    const result = await this.db.ejecutarConsulta(
      'INSERT INTO roles (nombre, descripcion, estado) VALUES (?, ?, ?)',
      [nombre.trim(), descripcion?.trim() ?? null, estado]
    );

    return this.obtenerRolPorId(result.insertId);
  }

  // ----------------------------------------------------------------
  // HU-02 — Editar rol
  // ----------------------------------------------------------------
  async actualizarRol(id, { nombre, descripcion, estado }) {
    const actual = await this._buscarRolOFallar(id);

    // Roles base no pueden ser renombrados.
    if (actual.es_base && nombre && nombre.trim() !== actual.nombre) {
      throw AppError.conflicto('Los roles base no se pueden renombrar.');
    }

    const nuevoNombre = nombre !== undefined ? nombre.trim() : actual.nombre;
    const nuevaDesc   = descripcion !== undefined ? (descripcion?.trim() ?? null) : actual.descripcion;
    const nuevoEstado = estado !== undefined ? estado : actual.estado;

    this._validarCamposRol({ nombre: nuevoNombre, descripcion: nuevaDesc, estado: nuevoEstado });

    // Verificar nombre duplicado solo si cambia.
    if (nuevoNombre !== actual.nombre) {
      const dup = await this.db.ejecutarConsulta(
        'SELECT id_rol FROM roles WHERE LOWER(TRIM(nombre)) = LOWER(TRIM(?)) AND id_rol <> ? LIMIT 1',
        [nuevoNombre, id]
      );
      if (dup.length > 0) {
        throw AppError.conflicto('Ya existe un rol con ese nombre.');
      }
    }

    await this.db.ejecutarConsulta(
      'UPDATE roles SET nombre = ?, descripcion = ?, estado = ? WHERE id_rol = ?',
      [nuevoNombre, nuevaDesc, nuevoEstado, id]
    );

    return this.obtenerRolPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-03 — Listar y filtrar roles con paginacion
  // ----------------------------------------------------------------
  async listarRoles({ q, estado, page = LIMITES.PAGINA_DEFECTO, limit = LIMITES.LIMITE_DEFECTO } = {}) {
    const pagina  = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite  = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset  = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (q) {
      condiciones.push('r.nombre LIKE ?');
      params.push(`%${q}%`);
    }
    if (estado) {
      condiciones.push('r.estado = ?');
      params.push(estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM roles r ${where}`,
      params
    );
    const total = totales.total;

    const filas = await this.db.ejecutarConsulta(
      `SELECT r.id_rol, r.nombre, r.descripcion, r.es_base, r.estado, r.created_at,
              COUNT(u.id_usuario) AS total_usuarios
         FROM roles r
         LEFT JOIN usuarios u ON u.id_rol = r.id_rol AND u.estado = 'activo'
         ${where}
         GROUP BY r.id_rol
         ORDER BY r.nombre ASC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-04 — Cambiar estado del rol
  // ----------------------------------------------------------------
  async cambiarEstado(id, estado) {
    const rol = await this._buscarRolOFallar(id);

    if (!['activo', 'inactivo'].includes(estado)) {
      throw AppError.validacion('El estado solo puede ser "activo" o "inactivo".');
    }

    if (rol.es_base) {
      throw AppError.conflicto('Los roles base no pueden cambiar de estado.');
    }

    if (estado === 'inactivo') {
      const [conteo] = await this.db.ejecutarConsulta(
        "SELECT COUNT(*) AS total FROM usuarios WHERE id_rol = ? AND estado = 'activo'",
        [id]
      );
      if (conteo.total > 0) {
        throw AppError.conflicto(
          `El rol tiene ${conteo.total} usuario(s) activo(s). Reasigna o inactiva esos usuarios primero.`
        );
      }
    }

    await this.db.ejecutarConsulta(
      'UPDATE roles SET estado = ? WHERE id_rol = ?',
      [estado, id]
    );

    return this.obtenerRolPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-05 — Detalle del rol
  // ----------------------------------------------------------------
  async obtenerRolPorId(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT id_rol, nombre, descripcion, es_base, estado, created_at, updated_at
         FROM roles WHERE id_rol = ? LIMIT 1`,
      [id]
    );

    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un rol con id ${id}.`);
    }

    const rol = filas[0];

    // Total de usuarios asignados.
    const [usuarios] = await this.db.ejecutarConsulta(
      "SELECT COUNT(*) AS total FROM usuarios WHERE id_rol = ? AND estado = 'activo'",
      [id]
    );
    rol.total_usuarios = usuarios.total;

    return rol;
  }

  // ----------------------------------------------------------------
  // HU-06 — Asignar modulo a un rol
  // ----------------------------------------------------------------
  async asignarModulo(id, { id_modulo, puede_ver = 0, puede_crear = 0, puede_editar = 0, puede_cambiar_estado = 0 }) {
    await this._buscarRolOFallar(id);

    if (!id_modulo) {
      throw AppError.validacion('El campo "id_modulo" es obligatorio.');
    }

    const modulos = await this.db.ejecutarConsulta(
      'SELECT id_modulo FROM modulos WHERE id_modulo = ? LIMIT 1',
      [id_modulo]
    );
    if (modulos.length === 0) {
      throw AppError.noEncontrado(`No existe un modulo con id ${id_modulo}.`);
    }

    // Upsert: si ya existe la asignacion la actualiza.
    const existente = await this.db.ejecutarConsulta(
      'SELECT id_permiso FROM permisos WHERE id_rol = ? AND id_modulo = ? LIMIT 1',
      [id, id_modulo]
    );

    if (existente.length > 0) {
      await this.db.ejecutarConsulta(
        `UPDATE permisos
            SET puede_ver = ?, puede_crear = ?, puede_editar = ?, puede_cambiar_estado = ?, estado = 'activo'
          WHERE id_rol = ? AND id_modulo = ?`,
        [puede_ver ? 1 : 0, puede_crear ? 1 : 0, puede_editar ? 1 : 0, puede_cambiar_estado ? 1 : 0, id, id_modulo]
      );
    } else {
      await this.db.ejecutarConsulta(
        `INSERT INTO permisos (id_rol, id_modulo, puede_ver, puede_crear, puede_editar, puede_cambiar_estado)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, id_modulo, puede_ver ? 1 : 0, puede_crear ? 1 : 0, puede_editar ? 1 : 0, puede_cambiar_estado ? 1 : 0]
      );
    }

    return this.listarModulosDelRol(id);
  }

  // ----------------------------------------------------------------
  // HU-07 — Listar modulos del rol
  // ----------------------------------------------------------------
  async listarModulosDelRol(id) {
    await this._buscarRolOFallar(id);

    return this.db.ejecutarConsulta(
      `SELECT p.id_permiso, m.id_modulo, m.nombre, m.ruta,
              p.puede_ver, p.puede_crear, p.puede_editar, p.puede_cambiar_estado,
              p.estado, p.created_at
         FROM permisos p
         JOIN modulos m ON m.id_modulo = p.id_modulo
        WHERE p.id_rol = ?
        ORDER BY m.nombre ASC`,
      [id]
    );
  }

  // ----------------------------------------------------------------
  // HU-08 — Retirar modulo de un rol
  // ----------------------------------------------------------------
  async retirarModulo(id, idModulo) {
    const rol = await this._buscarRolOFallar(id);

    const permisos = await this.db.ejecutarConsulta(
      'SELECT id_permiso FROM permisos WHERE id_rol = ? AND id_modulo = ? LIMIT 1',
      [id, idModulo]
    );
    if (permisos.length === 0) {
      throw AppError.noEncontrado(`El modulo ${idModulo} no esta asignado al rol ${id}.`);
    }

    // No retirar el ultimo modulo de un rol activo.
    if (rol.estado === 'activo') {
      const [conteo] = await this.db.ejecutarConsulta(
        "SELECT COUNT(*) AS total FROM permisos WHERE id_rol = ? AND estado = 'activo'",
        [id]
      );
      if (conteo.total <= 1) {
        throw AppError.conflicto('El rol debe tener al menos un modulo activo. Inactiva el rol primero si quieres retirar todos sus modulos.');
      }
    }

    // El rol Administrador (es_base + nombre) no puede perder modulos criticos.
    if (rol.es_base && rol.nombre === 'Administrador') {
      const modulo = await this.db.ejecutarConsulta(
        "SELECT ruta FROM modulos WHERE id_modulo = ? LIMIT 1",
        [idModulo]
      );
      if (modulo.length > 0 && ['roles', 'usuarios'].includes(modulo[0].ruta)) {
        throw AppError.conflicto('El rol Administrador no puede perder acceso a los modulos Roles o Usuarios.');
      }
    }

    await this.db.ejecutarConsulta(
      'DELETE FROM permisos WHERE id_rol = ? AND id_modulo = ?',
      [id, idModulo]
    );
  }

  // ----------------------------------------------------------------
  // Helpers privados
  // ----------------------------------------------------------------

  async _buscarRolOFallar(id) {
    const filas = await this.db.ejecutarConsulta(
      'SELECT id_rol, nombre, descripcion, es_base, estado FROM roles WHERE id_rol = ? LIMIT 1',
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un rol con id ${id}.`);
    }
    return filas[0];
  }

  _validarCamposRol({ nombre, descripcion, estado }) {
    if (!nombre || nombre.trim().length < 3) {
      throw AppError.validacion('El campo "nombre" debe tener al menos 3 caracteres.');
    }
    if (nombre.trim().length > 80) {
      throw AppError.validacion('El campo "nombre" no puede superar 80 caracteres.');
    }
    if (descripcion && descripcion.trim().length > 250) {
      throw AppError.validacion('El campo "descripcion" no puede superar 250 caracteres.');
    }
    if (estado && !['activo', 'inactivo'].includes(estado)) {
      throw AppError.validacion('El campo "estado" solo admite: activo, inactivo.');
    }
  }
}

module.exports = RolesServices;
