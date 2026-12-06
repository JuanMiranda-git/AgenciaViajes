// ==========================================================
// services/EncuestasServices.js
// HU-69, HU-70: Encuestas de satisfaccion
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class EncuestasServices {
  constructor() {
    this.database = new Database();
  }

  // ---- Crear encuesta (cliente envia survey) ----

  async crear(data) {
    const { id_reserva, id_cliente, comentario } = data;
    // La columna es calificacion_general; se acepta tambien "calificacion".
    const calificacion = data.calificacion_general ?? data.calificacion;

    if (!id_reserva) {
      throw AppError.validacion('El id_reserva es obligatorio.');
    }
    if (!id_cliente) {
      throw AppError.validacion('El id_cliente es obligatorio.');
    }
    const cal = parseInt(calificacion, 10);
    if (!Number.isInteger(cal) || cal < 1 || cal > 5) {
      throw AppError.validacion('La calificacion debe ser un numero entero entre 1 y 5.');
    }

    // Verificar que la reserva existe
    const reservaRows = await this.database.ejecutarConsulta(
      'SELECT id_reserva FROM reservas WHERE id_reserva = ?',
      [id_reserva]
    );
    if (!reservaRows || reservaRows.length === 0) {
      throw AppError.noEncontrado(`No se encontro la reserva con id ${id_reserva}.`);
    }

    const opcional = (valor, campo) => {
      if (valor === undefined || valor === null || valor === '') return null;
      const n = parseInt(valor, 10);
      if (!Number.isInteger(n) || n < 1 || n > 5) {
        throw AppError.validacion(`La ${campo} debe ser un numero entero entre 1 y 5.`);
      }
      return n;
    };
    const anonima = data.anonima === true || data.anonima === 1 || data.anonima === '1' || data.anonima === 'true';

    let result;
    try {
      result = await this.database.ejecutarConsulta(
        `INSERT INTO encuestas
           (id_reserva, id_cliente, anonima, calificacion_general, calificacion_transporte,
            calificacion_alojamiento, calificacion_itinerario, comentario)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id_reserva,
          anonima ? null : id_cliente,
          anonima ? 1 : 0,
          cal,
          opcional(data.calificacion_transporte, 'calificacion de transporte'),
          opcional(data.calificacion_alojamiento, 'calificacion de alojamiento'),
          opcional(data.calificacion_itinerario, 'calificacion de itinerario'),
          comentario ?? null
        ]
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw AppError.conflicto('Esta reserva ya tiene una encuesta registrada.');
      }
      throw error;
    }

    return this._obtenerPorId(result.insertId);
  }

  // ---- Encuestas pendientes (sin categoria) ----

  async listarPendientes(query) {
    const pagina = Math.max(1, parseInt(query.pagina ?? query.page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(query.limite ?? query.limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const [countRow] = await this.database.ejecutarConsulta(
      'SELECT COUNT(*) AS total FROM encuestas WHERE categoria IS NULL'
    );
    const total = countRow.total;

    const filas = await this.database.ejecutarConsulta(
      `SELECT e.id_encuesta, e.id_reserva, e.id_cliente,
              e.calificacion_general AS calificacion, e.comentario, e.fecha,
              c.nombre_completo AS cliente
       FROM encuestas e
       LEFT JOIN clientes c ON c.id_cliente = e.id_cliente
       WHERE e.categoria IS NULL
       ORDER BY e.fecha ASC
       LIMIT ? OFFSET ?`,
      [limite, offset]
    );

    return { filas, total, pagina, limite };
  }

  // ---- Categorizar encuesta ----

  async categorizar(id, data) {
    const encuesta = await this._obtenerPorId(id);

    const categoriasValidas = ['excelente', 'bueno', 'regular', 'malo'];
    if (!data.categoria || !categoriasValidas.includes(data.categoria)) {
      throw AppError.validacion(`La categoria debe ser una de: ${categoriasValidas.join(', ')}.`);
    }

    await this.database.ejecutarConsulta(
      'UPDATE encuestas SET categoria = ? WHERE id_encuesta = ?',
      [data.categoria, id]
    );

    return this._obtenerPorId(id);
  }

  // ---- Privado ----

  async _obtenerPorId(id) {
    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM encuestas WHERE id_encuesta = ?',
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro la encuesta con id ${id}.`);
    }
    return rows[0];
  }
}

module.exports = EncuestasServices;
