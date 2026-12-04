// ==========================================================
// services/ProveedoresServices.js
// Logica de negocio para el recurso "proveedores".
// Specs 006 — HU-36, HU-37, HU-38, HU-39, HU-40
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class ProveedoresServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-36: Registrar proveedor
  // ----------------------------------------------------------------
  async crearProveedor(data) {
    const { nombre, nit, tipo, rnt, contacto_nombre, telefono, correo, direccion, ciudad } = data;

    if (!nombre || !nit || !tipo || !telefono || !correo) {
      throw AppError.validacion('Los campos nombre, nit, tipo, telefono y correo son obligatorios.');
    }

    const tiposValidos = ['hotel', 'aerolinea', 'transporte', 'guia', 'operador', 'otro'];
    if (!tiposValidos.includes(tipo)) {
      throw AppError.validacion(`El tipo debe ser uno de: ${tiposValidos.join(', ')}.`);
    }

    // Verificar NIT unico
    const existente = await this.db.ejecutarConsulta(
      'SELECT id_proveedor FROM proveedores WHERE nit = ? LIMIT 1',
      [nit]
    );
    if (existente.length > 0) {
      throw AppError.conflicto(`Ya existe un proveedor con el NIT "${nit}".`);
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO proveedores
         (nombre, nit, tipo, rnt, contacto_nombre, telefono, correo, direccion, ciudad)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, nit, tipo, rnt ?? null, contacto_nombre ?? null, telefono, correo, direccion ?? null, ciudad ?? null]
    );

    const rows = await this.db.ejecutarConsulta(
      'SELECT * FROM proveedores WHERE id_proveedor = ?',
      [result.insertId]
    );

    return this._mapear(rows[0]);
  }

  // ----------------------------------------------------------------
  // HU-37: Consultar proveedores (listado paginado con filtros)
  // ----------------------------------------------------------------
  async listarProveedores({ page, limit, q, tipo, estado }) {
    const pagina = Math.max(1, parseInt(page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (q) {
      condiciones.push('(nombre LIKE ? OR nit LIKE ? OR ciudad LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    if (tipo) {
      condiciones.push('tipo = ?');
      params.push(tipo);
    }

    if (estado) {
      condiciones.push('estado = ?');
      params.push(estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [{ total }] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM proveedores ${where}`,
      params
    );

    const rows = await this.db.ejecutarConsulta(
      `SELECT * FROM proveedores ${where} ORDER BY nombre ASC LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { data: rows.map(this._mapear), total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-37: Detalle proveedor
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const rows = await this.db.ejecutarConsulta(
      'SELECT * FROM proveedores WHERE id_proveedor = ? LIMIT 1',
      [id]
    );

    if (rows.length === 0) {
      throw AppError.noEncontrado(`No existe un proveedor con id ${id}.`);
    }

    return this._mapear(rows[0]);
  }

  // ----------------------------------------------------------------
  // HU-38: Actualizar proveedor
  // ----------------------------------------------------------------
  async actualizarProveedor(id, data) {
    await this.obtenerPorId(id); // lanza noEncontrado si no existe

    const { nombre, nit, tipo, rnt, contacto_nombre, telefono, correo, direccion, ciudad } = data;

    if (!nombre || !nit || !tipo || !telefono || !correo) {
      throw AppError.validacion('Los campos nombre, nit, tipo, telefono y correo son obligatorios.');
    }

    const tiposValidos = ['hotel', 'aerolinea', 'transporte', 'guia', 'operador', 'otro'];
    if (!tiposValidos.includes(tipo)) {
      throw AppError.validacion(`El tipo debe ser uno de: ${tiposValidos.join(', ')}.`);
    }

    // Verificar NIT unico excluyendo el propio registro
    const duplicado = await this.db.ejecutarConsulta(
      'SELECT id_proveedor FROM proveedores WHERE nit = ? AND id_proveedor <> ? LIMIT 1',
      [nit, id]
    );
    if (duplicado.length > 0) {
      throw AppError.conflicto(`Ya existe otro proveedor con el NIT "${nit}".`);
    }

    await this.db.ejecutarConsulta(
      `UPDATE proveedores
          SET nombre = ?, nit = ?, tipo = ?, rnt = ?, contacto_nombre = ?,
              telefono = ?, correo = ?, direccion = ?, ciudad = ?
        WHERE id_proveedor = ?`,
      [nombre, nit, tipo, rnt ?? null, contacto_nombre ?? null, telefono, correo, direccion ?? null, ciudad ?? null, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-39: Cambiar estado proveedor
  // ----------------------------------------------------------------
  async cambiarEstado(id, estado) {
    const estadosValidos = ['activo', 'inactivo'];
    if (!estadosValidos.includes(estado)) {
      throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
    }

    await this.obtenerPorId(id); // lanza noEncontrado si no existe

    if (estado === 'inactivo') {
      // No se puede inactivar si tiene servicios activos en paquetes publicados
      const enUso = await this.db.ejecutarConsulta(
        `SELECT sp.id_servicio_proveedor
           FROM servicios_proveedor sp
           JOIN servicios_paquete spq ON spq.id_servicio_proveedor = sp.id_servicio_proveedor
           JOIN paquetes_turisticos pt ON pt.id_paquete = spq.id_paquete
          WHERE sp.id_proveedor = ?
            AND sp.estado = 'activo'
            AND pt.estado = 'publicado'
          LIMIT 1`,
        [id]
      );

      if (enUso.length > 0) {
        throw AppError.conflicto(
          'No se puede inactivar el proveedor porque tiene servicios activos en paquetes publicados.'
        );
      }
    }

    await this.db.ejecutarConsulta(
      'UPDATE proveedores SET estado = ? WHERE id_proveedor = ?',
      [estado, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-40: Listar servicios de un proveedor
  // ----------------------------------------------------------------
  async listarServicios(idProveedor) {
    await this.obtenerPorId(idProveedor); // valida que el proveedor exista

    const rows = await this.db.ejecutarConsulta(
      'SELECT * FROM servicios_proveedor WHERE id_proveedor = ? ORDER BY nombre ASC',
      [idProveedor]
    );

    return rows.map(this._mapearServicio);
  }

  // ----------------------------------------------------------------
  // HU-40: Registrar servicio en un proveedor
  // ----------------------------------------------------------------
  async crearServicio(idProveedor, data) {
    await this.obtenerPorId(idProveedor); // valida que el proveedor exista

    const { nombre, tipo, tarifa, unidad } = data;

    if (!nombre || !tipo) {
      throw AppError.validacion('Los campos nombre y tipo son obligatorios.');
    }

    const tiposValidos = ['vuelo', 'hotel', 'actividad', 'traslado', 'seguro', 'alimentacion'];
    if (!tiposValidos.includes(tipo)) {
      throw AppError.validacion(`El tipo de servicio debe ser uno de: ${tiposValidos.join(', ')}.`);
    }

    const unidadesValidas = ['persona', 'noche', 'trayecto', 'servicio'];
    const unidadFinal = unidad ?? 'servicio';
    if (!unidadesValidas.includes(unidadFinal)) {
      throw AppError.validacion(`La unidad debe ser una de: ${unidadesValidas.join(', ')}.`);
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO servicios_proveedor (id_proveedor, nombre, tipo, tarifa, unidad)
       VALUES (?, ?, ?, ?, ?)`,
      [idProveedor, nombre, tipo, tarifa ?? 0, unidadFinal]
    );

    const rows = await this.db.ejecutarConsulta(
      'SELECT * FROM servicios_proveedor WHERE id_servicio_proveedor = ?',
      [result.insertId]
    );

    return this._mapearServicio(rows[0]);
  }

  // ----------------------------------------------------------------
  // Helpers internos
  // ----------------------------------------------------------------
  _mapear(row) {
    return {
      id_proveedor: row.id_proveedor,
      nombre: row.nombre,
      nit: row.nit,
      tipo: row.tipo,
      rnt: row.rnt,
      contacto_nombre: row.contacto_nombre,
      telefono: row.telefono,
      correo: row.correo,
      direccion: row.direccion,
      ciudad: row.ciudad,
      estado: row.estado,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  _mapearServicio(row) {
    return {
      id_servicio_proveedor: row.id_servicio_proveedor,
      id_proveedor: row.id_proveedor,
      nombre: row.nombre,
      tipo: row.tipo,
      tarifa: row.tarifa,
      unidad: row.unidad,
      estado: row.estado,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }
}

module.exports = ProveedoresServices;
