// ==========================================================
// services/IndicadoresServices.js
// HU-73: Dashboard de indicadores de desempeno
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');

class IndicadoresServices {
  constructor() {
    this.database = new Database();
  }

  async obtenerIndicadores(query) {
    // Filtros opcionales de periodo
    let whereFechaReserva = '';
    const paramsReserva = [];

    if (query.periodo) {
      const periodos = {
        hoy: 'DATE(fecha_reserva) = CURDATE()',
        semana: 'fecha_reserva >= DATE_SUB(NOW(), INTERVAL 7 DAY)',
        mes: 'fecha_reserva >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
        anio: 'fecha_reserva >= DATE_SUB(NOW(), INTERVAL 1 YEAR)'
      };
      if (!periodos[query.periodo]) {
        throw AppError.validacion('El periodo debe ser: hoy, semana, mes, anio.');
      }
      whereFechaReserva = `WHERE ${periodos[query.periodo]}`;
    }

    // Reservas por estado
    const reservasRows = await this.database.ejecutarConsulta(
      `SELECT estado, COUNT(*) AS cantidad
       FROM reservas
       ${whereFechaReserva}
       GROUP BY estado`
    );

    const reservas_por_estado = {};
    for (const row of reservasRows) {
      reservas_por_estado[row.estado] = row.cantidad;
    }

    // Total de ventas
    const ventasRows = await this.database.ejecutarConsulta(
      `SELECT COALESCE(SUM(total), 0) AS ventas_total FROM reservas ${whereFechaReserva}`
    );
    const ventas_total = ventasRows[0].ventas_total;

    // Paquetes publicados (activos)
    const paquetesRows = await this.database.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM paquetes_turisticos WHERE estado = 'activo' OR estado = 1`
    );
    const paquetes_publicados = paquetesRows[0].total;

    return {
      reservas_por_estado,
      ventas_total,
      paquetes_publicados
    };
  }
}

module.exports = IndicadoresServices;
