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

  // Esquema real: estado ENUM('exito','fallo'), error, fecha, intentos;
  // el tipo viene de la plantilla (plantillas_notificacion.tipo).
  // Se aceptan los filtros publicados (enviado/fallido) y los del esquema.
  async listar(query) {
    const pagina = Math.max(1, parseInt(query.pagina ?? query.page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(query.limite ?? query.limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const estados = { enviado: 'exito', exito: 'exito', fallido: 'fallo', fallo: 'fallo' };
    const tiposValidos = ['confirmacion', 'recordatorio', 'cambio', 'cancelacion'];

    const condiciones = [];
    const params = [];

    if (query.estado) {
      if (query.estado === 'pendiente') {
        // El esquema no registra envios pendientes: solo exito o fallo.
        return { filas: [], total: 0, pagina, limite };
      }
      if (!estados[query.estado]) {
        throw AppError.validacion('El estado debe ser uno de: enviado, fallido, pendiente.');
      }
      condiciones.push('e.estado = ?');
      params.push(estados[query.estado]);
    }

    if (query.tipo) {
      if (!tiposValidos.includes(query.tipo)) {
        throw AppError.validacion(`El tipo debe ser uno de: ${tiposValidos.join(', ')}.`);
      }
      condiciones.push('p.tipo = ?');
      params.push(query.tipo);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const desde = `FROM envios_notificacion e
       LEFT JOIN plantillas_notificacion p ON p.id_plantilla = e.id_plantilla`;

    const [countRows] = await this.database.ejecutarConsulta(
      `SELECT COUNT(*) AS total ${desde} ${where}`,
      params
    );
    const total = countRows.total;

    const filas = await this.database.ejecutarConsulta(
      `SELECT e.id_envio, e.id_reserva, e.id_plantilla, p.tipo, e.destinatario,
              e.estado, e.error, e.intentos, e.fecha, e.created_at, e.updated_at
       ${desde} ${where}
       ORDER BY e.fecha DESC
       LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total, pagina, limite };
  }

  // No hay servidor de correo configurado: el reenvio registra el
  // intento (intentos + 1) y lo dice en la respuesta, sin fingir exito.
  async reenviar(id) {
    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM envios_notificacion WHERE id_envio = ?',
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el envio con id ${id}.`);
    }

    await this.database.ejecutarConsulta(
      'UPDATE envios_notificacion SET intentos = LEAST(intentos + 1, 255) WHERE id_envio = ?',
      [id]
    );
    const actualizado = await this.database.ejecutarConsulta(
      'SELECT * FROM envios_notificacion WHERE id_envio = ?',
      [id]
    );

    return {
      envio: actualizado[0],
      reenviado: false,
      mensaje: 'No hay un servidor de correo configurado; se registro el intento de reenvio.'
    };
  }
}

module.exports = EnviosNotificacionServices;
