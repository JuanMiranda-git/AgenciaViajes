// ==========================================================
// services/NotificacionesServices.js
// HU-55: Configuracion y plantillas de notificaciones
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');

class NotificacionesServices {
  constructor() {
    this.database = new Database();
  }

  // ---- Configuracion ----

  async obtenerConfiguracion() {
    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM configuracion_notificaciones WHERE id_configuracion = 1 LIMIT 1'
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado('No se encontro la configuracion de notificaciones.');
    }
    return rows[0];
  }

  async actualizarConfiguracion(data) {
    const { notificaciones_globales } = data;

    if (notificaciones_globales === undefined || notificaciones_globales === null) {
      throw AppError.validacion('El campo "notificaciones_globales" es obligatorio.');
    }

    const valor = notificaciones_globales ? 1 : 0;

    const result = await this.database.ejecutarConsulta(
      'UPDATE configuracion_notificaciones SET notificaciones_globales = ? WHERE id_configuracion = 1',
      [valor]
    );

    if (result.affectedRows === 0) {
      throw AppError.noEncontrado('No se encontro la configuracion de notificaciones.');
    }

    return this.obtenerConfiguracion();
  }

  // ---- Plantillas ----

  async listarPlantillas() {
    const rows = await this.database.ejecutarConsulta(
      'SELECT id_plantilla, tipo, asunto, cuerpo_html, activa, created_at, updated_at FROM plantillas_notificacion ORDER BY tipo ASC'
    );
    return rows;
  }

  async actualizarPlantilla(tipo, data) {
    const tiposValidos = ['confirmacion', 'recordatorio', 'cambio', 'cancelacion'];
    if (!tiposValidos.includes(tipo)) {
      throw AppError.validacion(`El tipo de plantilla debe ser uno de: ${tiposValidos.join(', ')}.`);
    }

    const rows = await this.database.ejecutarConsulta(
      'SELECT id_plantilla FROM plantillas_notificacion WHERE tipo = ?',
      [tipo]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro la plantilla de tipo "${tipo}".`);
    }

    const campos = [];
    const valores = [];

    if (data.asunto !== undefined) {
      if (!data.asunto || typeof data.asunto !== 'string' || data.asunto.trim().length === 0) {
        throw AppError.validacion('El campo "asunto" no puede estar vacio.');
      }
      campos.push('asunto = ?');
      valores.push(data.asunto.trim());
    }

    if (data.cuerpo_html !== undefined) {
      if (!data.cuerpo_html || typeof data.cuerpo_html !== 'string' || data.cuerpo_html.trim().length === 0) {
        throw AppError.validacion('El campo "cuerpo_html" no puede estar vacio.');
      }
      campos.push('cuerpo_html = ?');
      valores.push(data.cuerpo_html.trim());
    }

    if (data.activa !== undefined) {
      campos.push('activa = ?');
      valores.push(data.activa ? 1 : 0);
    }

    if (campos.length === 0) {
      throw AppError.validacion('Debe enviar al menos un campo a actualizar: asunto, cuerpo_html, activa.');
    }

    valores.push(tipo);
    await this.database.ejecutarConsulta(
      `UPDATE plantillas_notificacion SET ${campos.join(', ')} WHERE tipo = ?`,
      valores
    );

    const actualizadas = await this.database.ejecutarConsulta(
      'SELECT * FROM plantillas_notificacion WHERE tipo = ?',
      [tipo]
    );
    return actualizadas[0];
  }
}

module.exports = NotificacionesServices;
