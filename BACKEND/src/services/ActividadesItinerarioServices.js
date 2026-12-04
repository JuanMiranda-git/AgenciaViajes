/**
 * services/ActividadesItinerarioServices.js
 * Logica de negocio para Actividades de Itinerario — Spec 005
 * HU-35: actualizar y eliminar actividades
 */

const Database = require('../config/database');
const AppError = require('../utils/AppError');

class ActividadesItinerarioServices {
  constructor() {
    this.db = new Database();
  }

  _parsearId(valor, campo = 'id') {
    const id = parseInt(valor, 10);
    if (!Number.isInteger(id) || id <= 0) {
      throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
    }
    return id;
  }

  async _obtenerActividad(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT ai.*, sv.nombre AS nombre_servicio_proveedor
         FROM actividades_itinerario ai
         LEFT JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = ai.id_servicio_proveedor
        WHERE ai.id_actividad_itinerario = ? LIMIT 1`,
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe una actividad con id ${id}.`);
    }
    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-35 — Actualizar actividad
  // ----------------------------------------------------------------
  async actualizar(id, {
    dia, hora_inicio, hora_fin, actividad, lugar, id_servicio_proveedor
  }) {
    const actual = await this._obtenerActividad(id);

    const nuevoDia = dia !== undefined ? parseInt(dia, 10) : actual.dia;
    const nuevaHoraI = hora_inicio !== undefined ? hora_inicio : actual.hora_inicio;
    const nuevaHoraF = hora_fin !== undefined ? hora_fin : actual.hora_fin;
    const nuevaActividad = actividad !== undefined ? actividad.trim() : actual.actividad;
    const nuevoLugar = lugar !== undefined ? lugar : actual.lugar;

    if (!Number.isInteger(nuevoDia) || nuevoDia < 1) {
      throw AppError.validacion('El campo "dia" debe ser un entero >= 1.');
    }

    if (!nuevaHoraI || !nuevaHoraF) {
      throw AppError.validacion('Los campos "hora_inicio" y "hora_fin" son obligatorios.');
    }
    if (nuevaHoraF <= nuevaHoraI) {
      throw AppError.validacion('"hora_fin" debe ser posterior a "hora_inicio".');
    }

    if (!nuevaActividad || nuevaActividad.length === 0) {
      throw AppError.validacion('El campo "actividad" es obligatorio.');
    }
    if (nuevaActividad.length > 100) {
      throw AppError.validacion('El campo "actividad" no puede superar 100 caracteres.');
    }

    if (nuevoLugar && nuevoLugar.length > 120) {
      throw AppError.validacion('El campo "lugar" no puede superar 120 caracteres.');
    }

    // Manejar servicio proveedor
    let idServicio = actual.id_servicio_proveedor;
    if (id_servicio_proveedor !== undefined) {
      if (id_servicio_proveedor === null) {
        idServicio = null;
      } else {
        idServicio = this._parsearId(id_servicio_proveedor, 'id_servicio_proveedor');
        const sv = await this.db.ejecutarConsulta(
          'SELECT id_servicio_proveedor FROM servicios_proveedor WHERE id_servicio_proveedor = ? LIMIT 1',
          [idServicio]
        );
        if (sv.length === 0) {
          throw AppError.validacion(`No existe un servicio de proveedor con id ${idServicio}.`);
        }
      }
    }

    await this.db.ejecutarConsulta(
      `UPDATE actividades_itinerario
          SET dia = ?, hora_inicio = ?, hora_fin = ?, actividad = ?, lugar = ?, id_servicio_proveedor = ?
        WHERE id_actividad_itinerario = ?`,
      [nuevoDia, nuevaHoraI, nuevaHoraF, nuevaActividad, nuevoLugar || null, idServicio, id]
    );

    return this._obtenerActividad(id);
  }

  // ----------------------------------------------------------------
  // HU-35 — Eliminar actividad (hard delete)
  // ----------------------------------------------------------------
  async eliminar(id) {
    await this._obtenerActividad(id);

    await this.db.ejecutarConsulta(
      'DELETE FROM actividades_itinerario WHERE id_actividad_itinerario = ?',
      [id]
    );

    return { eliminado: true };
  }
}

module.exports = ActividadesItinerarioServices;
