// ==========================================================
// services/EnviosNotificacionServices.js
// HU-58: Historial de envios y reenvio de notificaciones
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class EnviosNotificacionServices {
  constructor() {
    this.database = new Database();
  }

  async listar(query) {
    const pagina = Math.max(1, parseInt(query.pagina ?? query.page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(query.limite ?? query.limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const estadosValidos = ['enviado', 'fallido', 'pendiente'];
    const tiposValidos = ['confirmacion', 'recordatorio', 'cambio', 'cancelacion'];

    const condiciones = [];
    const params = [];

    if (query.estado) {
      if (!estadosValidos.includes(query.estado)) {
        throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
      }
      condiciones.push('estado = ?');
      params.push(query.estado);
    }

    if (query.tipo) {
      if (!tiposValidos.includes(query.tipo)) {
        throw AppError.validacion(`El tipo debe ser uno de: ${tiposValidos.join(', ')}.`);
      }
      condiciones.push('tipo = ?');
      params.push(query.tipo);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [countRows] = await this.database.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM envios_notificacion ${where}`,
      params
    );
    const total = countRows.total;

    const filas = await this.database.ejecutarConsulta(
      `SELECT id_envio, id_reserva, tipo, destinatario, estado, mensaje_error, fecha_envio, created_at, updated_at
       FROM envios_notificacion ${where}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total, pagina, limite };
  }

  async reenviar(id) {
    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM envios_notificacion WHERE id_envio = ?',
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el envio con id ${id}.`);
    }

    const envio = rows[0];

    // Marcar el envio original como reenviado (pendiente de nuevo)
    // y crear un nuevo registro de reenvio
    const result = await this.database.ejecutarConsulta(
      `INSERT INTO envios_notificacion (id_reserva, tipo, destinatario, estado, fecha_envio)
       VALUES (?, ?, ?, 'pendiente', NULL)`,
      [envio.id_reserva, envio.tipo, envio.destinatario]
    );

    const nuevo = await this.database.ejecutarConsulta(
      'SELECT * FROM envios_notificacion WHERE id_envio = ?',
      [result.insertId]
    );

    return nuevo[0];
  }
}

module.exports = EnviosNotificacionServices;
