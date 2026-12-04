// ==========================================================
// services/ServiciosProveedorServices.js
// Logica de negocio para /servicios-proveedor/:id
// Specs 006 — HU-40
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');

class ServiciosProveedorServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-40: Obtener servicio por id
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const rows = await this.db.ejecutarConsulta(
      'SELECT * FROM servicios_proveedor WHERE id_servicio_proveedor = ? LIMIT 1',
      [id]
    );

    if (rows.length === 0) {
      throw AppError.noEncontrado(`No existe un servicio de proveedor con id ${id}.`);
    }

    return this._mapear(rows[0]);
  }

  // ----------------------------------------------------------------
  // HU-40: Actualizar servicio
  // ----------------------------------------------------------------
  async actualizarServicio(id, data) {
    await this.obtenerPorId(id); // lanza noEncontrado si no existe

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

    await this.db.ejecutarConsulta(
      `UPDATE servicios_proveedor
          SET nombre = ?, tipo = ?, tarifa = ?, unidad = ?
        WHERE id_servicio_proveedor = ?`,
      [nombre, tipo, tarifa ?? 0, unidadFinal, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-40: Cambiar estado (inactivar)
  // ----------------------------------------------------------------
  async cambiarEstado(id, estado) {
    const estadosValidos = ['activo', 'inactivo'];
    if (!estadosValidos.includes(estado)) {
      throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
    }

    await this.obtenerPorId(id); // lanza noEncontrado si no existe

    await this.db.ejecutarConsulta(
      'UPDATE servicios_proveedor SET estado = ? WHERE id_servicio_proveedor = ?',
      [estado, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // Helper interno
  // ----------------------------------------------------------------
  _mapear(row) {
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

module.exports = ServiciosProveedorServices;
