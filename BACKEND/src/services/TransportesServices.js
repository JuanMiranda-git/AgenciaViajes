// ==========================================================
// services/TransportesServices.js
// Logica de negocio para el recurso "transportes".
// Specs 008 — HU-45, HU-46, HU-48
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class TransportesServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-45: Registrar transporte
  // ----------------------------------------------------------------
  async crearTransporte(data) {
    const { id_proveedor, tipo_vehiculo, placa_o_codigo, capacidad, disponibilidad } = data;

    if (!id_proveedor || !tipo_vehiculo || !placa_o_codigo || capacidad === undefined || capacidad === null) {
      throw AppError.validacion('Los campos id_proveedor, tipo_vehiculo, placa_o_codigo y capacidad son obligatorios.');
    }

    const tiposValidos = ['bus', 'buseta', 'van', 'automovil', 'avion', 'lancha'];
    if (!tiposValidos.includes(tipo_vehiculo)) {
      throw AppError.validacion(`El tipo_vehiculo debe ser uno de: ${tiposValidos.join(', ')}.`);
    }

    const capNum = parseInt(capacidad, 10);
    if (!Number.isInteger(capNum) || capNum < 1 || capNum > 500) {
      throw AppError.validacion('La capacidad debe ser un numero entero entre 1 y 500.');
    }

    const disponibilidades = ['disponible', 'en_servicio', 'mantenimiento'];
    const disponibilidadFinal = disponibilidad ?? 'disponible';
    if (!disponibilidades.includes(disponibilidadFinal)) {
      throw AppError.validacion(`La disponibilidad debe ser una de: ${disponibilidades.join(', ')}.`);
    }

    // Verificar unicidad (id_proveedor, placa_o_codigo)
    const duplicado = await this.db.ejecutarConsulta(
      'SELECT id_transporte FROM transportes WHERE id_proveedor = ? AND placa_o_codigo = ? LIMIT 1',
      [id_proveedor, placa_o_codigo]
    );
    if (duplicado.length > 0) {
      throw AppError.conflicto(
        `Ya existe un transporte con la placa/codigo "${placa_o_codigo}" para este proveedor.`
      );
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO transportes (id_proveedor, tipo_vehiculo, placa_o_codigo, capacidad, disponibilidad)
       VALUES (?, ?, ?, ?, ?)`,
      [id_proveedor, tipo_vehiculo, placa_o_codigo, capNum, disponibilidadFinal]
    );

    return this.obtenerPorId(result.insertId);
  }

  // ----------------------------------------------------------------
  // HU-46: Consultar transportes (listado paginado con filtros)
  // ----------------------------------------------------------------
  async listarTransportes({ page, limit, tipo, disponibilidad, proveedor }) {
    const pagina = Math.max(1, parseInt(page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (tipo) {
      condiciones.push('t.tipo_vehiculo = ?');
      params.push(tipo);
    }

    if (disponibilidad) {
      condiciones.push('t.disponibilidad = ?');
      params.push(disponibilidad);
    }

    if (proveedor) {
      condiciones.push('t.id_proveedor = ?');
      params.push(parseInt(proveedor, 10));
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [{ total }] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM transportes t ${where}`,
      params
    );

    const rows = await this.db.ejecutarConsulta(
      `SELECT t.*, p.nombre AS proveedor_nombre
         FROM transportes t
         JOIN proveedores p ON p.id_proveedor = t.id_proveedor
        ${where}
        ORDER BY t.tipo_vehiculo ASC, t.placa_o_codigo ASC
        LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { data: rows.map(this._mapear), total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-46: Detalle transporte
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const rows = await this.db.ejecutarConsulta(
      `SELECT t.*, p.nombre AS proveedor_nombre
         FROM transportes t
         JOIN proveedores p ON p.id_proveedor = t.id_proveedor
        WHERE t.id_transporte = ?
        LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      throw AppError.noEncontrado(`No existe un transporte con id ${id}.`);
    }

    return this._mapear(rows[0]);
  }

  // ----------------------------------------------------------------
  // HU-48: Actualizar transporte
  // ----------------------------------------------------------------
  async actualizarTransporte(id, data) {
    await this.obtenerPorId(id); // lanza noEncontrado si no existe

    const { tipo_vehiculo, placa_o_codigo, capacidad, disponibilidad } = data;

    if (!tipo_vehiculo || !placa_o_codigo || capacidad === undefined || capacidad === null) {
      throw AppError.validacion('Los campos tipo_vehiculo, placa_o_codigo y capacidad son obligatorios.');
    }

    const tiposValidos = ['bus', 'buseta', 'van', 'automovil', 'avion', 'lancha'];
    if (!tiposValidos.includes(tipo_vehiculo)) {
      throw AppError.validacion(`El tipo_vehiculo debe ser uno de: ${tiposValidos.join(', ')}.`);
    }

    const capNum = parseInt(capacidad, 10);
    if (!Number.isInteger(capNum) || capNum < 1 || capNum > 500) {
      throw AppError.validacion('La capacidad debe ser un numero entero entre 1 y 500.');
    }

    if (disponibilidad) {
      const disponibilidades = ['disponible', 'en_servicio', 'mantenimiento'];
      if (!disponibilidades.includes(disponibilidad)) {
        throw AppError.validacion(`La disponibilidad debe ser una de: ${disponibilidades.join(', ')}.`);
      }
    }

    await this.db.ejecutarConsulta(
      `UPDATE transportes
          SET tipo_vehiculo = ?, placa_o_codigo = ?, capacidad = ?
              ${disponibilidad ? ', disponibilidad = ?' : ''}
        WHERE id_transporte = ?`,
      disponibilidad
        ? [tipo_vehiculo, placa_o_codigo, capNum, disponibilidad, id]
        : [tipo_vehiculo, placa_o_codigo, capNum, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-48: Cambiar estado (inactivar)
  // ----------------------------------------------------------------
  async cambiarEstado(id, estado) {
    const estadosValidos = ['activo', 'inactivo'];
    if (!estadosValidos.includes(estado)) {
      throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
    }

    await this.obtenerPorId(id); // lanza noEncontrado si no existe

    await this.db.ejecutarConsulta(
      'UPDATE transportes SET estado = ? WHERE id_transporte = ?',
      [estado, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // Helper de mapeo
  // ----------------------------------------------------------------
  _mapear(row) {
    return {
      id_transporte: row.id_transporte,
      id_proveedor: row.id_proveedor,
      proveedor_nombre: row.proveedor_nombre ?? undefined,
      tipo_vehiculo: row.tipo_vehiculo,
      placa_o_codigo: row.placa_o_codigo,
      capacidad: row.capacidad,
      disponibilidad: row.disponibilidad,
      estado: row.estado,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }
}

module.exports = TransportesServices;
