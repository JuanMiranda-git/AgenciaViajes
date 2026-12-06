// ==========================================================
// services/DesempenoServices.js
// HU-70, HU-71, HU-72: Retroalimentacion, informes y reportes de desempeno
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class DesempenoServices {
  constructor() {
    this.database = new Database();
  }

  // ---- HU-70: Retroalimentacion / feedback de encuestas ----

  async obtenerRetroalimentacion(query) {
    const condiciones = [];
    const params = [];

    if (query.desde) {
      condiciones.push('e.fecha >= ?');
      params.push(new Date(query.desde));
    }
    if (query.hasta) {
      condiciones.push('e.fecha <= ?');
      params.push(new Date(query.hasta));
    }
    if (query.categoria) {
      condiciones.push('e.categoria = ?');
      params.push(String(query.categoria));
    }
    if (query.paquete) {
      const idPaquete = parseInt(query.paquete, 10);
      if (!Number.isInteger(idPaquete) || idPaquete <= 0) {
        throw AppError.validacion('El filtro "paquete" debe ser un numero entero positivo.');
      }
      condiciones.push('r.id_paquete = ?');
      params.push(idPaquete);
    }
    if (query.proveedor) {
      const idProv = parseInt(query.proveedor, 10);
      if (!Number.isInteger(idProv) || idProv <= 0) {
        throw AppError.validacion('El filtro "proveedor" debe ser un numero entero positivo.');
      }
      condiciones.push(`EXISTS (
        SELECT 1 FROM servicios_paquete sp
        JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = sp.id_servicio_proveedor
        WHERE sp.id_paquete = r.id_paquete AND sv.id_proveedor = ?
      )`);
      params.push(idProv);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const filas = await this.database.ejecutarConsulta(
      `SELECT e.id_encuesta, e.id_reserva, e.calificacion_general AS calificacion,
              e.calificacion_transporte, e.calificacion_alojamiento, e.calificacion_itinerario,
              e.comentario, e.categoria, e.fecha,
              c.nombre_completo AS cliente,
              p.nombre AS paquete
       FROM encuestas e
       LEFT JOIN reservas r ON r.id_reserva = e.id_reserva
       LEFT JOIN clientes c ON c.id_cliente = e.id_cliente
       LEFT JOIN paquetes_turisticos p ON p.id_paquete = r.id_paquete
       ${where}
       ORDER BY e.fecha DESC`,
      params
    );

    // Calcular estadisticas
    const total = filas.length;
    const promedio = total > 0
      ? filas.reduce((acc, f) => acc + (f.calificacion || 0), 0) / total
      : 0;

    const porCategoria = { excelente: 0, bueno: 0, regular: 0, malo: 0, sin_categoria: 0 };
    for (const f of filas) {
      if (f.categoria) {
        porCategoria[f.categoria] = (porCategoria[f.categoria] || 0) + 1;
      } else {
        porCategoria.sin_categoria += 1;
      }
    }

    return {
      total,
      promedio_calificacion: Math.round(promedio * 100) / 100,
      por_categoria: porCategoria,
      encuestas: filas
    };
  }

  // ---- HU-71: Generar informe ----

  // La tabla guarda titulo, periodo y un JSON de metricas (NOT NULL).
  // Las metricas se calculan con el reporte de reservas del periodo.
  async generarInforme(data, idUsuario) {
    const titulo = String(data.titulo ?? data.tipo ?? '').trim();
    if (!titulo) {
      throw AppError.validacion('El campo "tipo" (titulo del informe) es obligatorio.');
    }
    if (titulo.length > 150) {
      throw AppError.validacion('El titulo del informe no puede superar 150 caracteres.');
    }
    if (!data.periodo_inicio || !data.periodo_fin) {
      throw AppError.validacion('Los campos "periodo_inicio" y "periodo_fin" son obligatorios.');
    }
    if (String(data.periodo_fin) < String(data.periodo_inicio)) {
      throw AppError.validacion('"periodo_fin" no puede ser anterior a "periodo_inicio".');
    }

    const reservas = await this.reporteReservas({ desde: data.periodo_inicio, hasta: `${data.periodo_fin} 23:59:59` });
    const metricas = {
      reservas: reservas.resumen,
      top_paquetes: reservas.top_paquetes,
      parametros: data.parametros ?? null
    };

    const result = await this.database.ejecutarConsulta(
      `INSERT INTO informes_desempeno (titulo, periodo_inicio, periodo_fin, metricas, recomendaciones, id_usuario)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        titulo,
        data.periodo_inicio,
        data.periodo_fin,
        JSON.stringify(metricas),
        data.recomendaciones ?? null,
        idUsuario ?? null
      ]
    );

    return this._obtenerInformePorId(result.insertId);
  }

  async obtenerInforme(id, formato) {
    const informe = await this._obtenerInformePorId(id);

    // Stub: en produccion aqui se generaria/serviria el archivo
    return {
      ...informe,
      formato: formato ?? 'json',
      mensaje_generacion: 'La generacion de archivos no esta implementada en este entorno.'
    };
  }

  async enviarInforme(id) {
    const informe = await this._obtenerInformePorId(id);
    // Stub: en produccion aqui se enviaria el informe por correo
    return {
      informe,
      enviado: false,
      mensaje: 'El envio de informes por correo no esta implementado en este entorno.'
    };
  }

  async _obtenerInformePorId(id) {
    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM informes_desempeno WHERE id_informe = ?',
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el informe con id ${id}.`);
    }
    return rows[0];
  }

  // ---- HU-72: Reportes ----

  async reporteReservas(query) {
    const condiciones = [];
    const params = [];

    if (query.periodo) {
      const periodos = {
        hoy: 'DATE(r.created_at) = CURDATE()',
        semana: 'r.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)',
        mes: 'r.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
        anio: 'r.created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)'
      };
      if (!periodos[query.periodo]) {
        throw AppError.validacion('El periodo debe ser: hoy, semana, mes, anio.');
      }
      condiciones.push(periodos[query.periodo]);
    }

    if (query.desde) {
      condiciones.push('r.created_at >= ?');
      params.push(new Date(query.desde));
    }
    if (query.hasta) {
      condiciones.push('r.created_at <= ?');
      params.push(new Date(query.hasta));
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const resumen = await this.database.ejecutarConsulta(
      `SELECT
         COUNT(*) AS total_reservas,
         SUM(CASE WHEN r.estado = 'pendiente' THEN 1 ELSE 0 END) AS pendientes,
         SUM(CASE WHEN r.estado = 'confirmada' THEN 1 ELSE 0 END) AS confirmadas,
         SUM(CASE WHEN r.estado = 'cancelada' THEN 1 ELSE 0 END) AS canceladas,
         SUM(CASE WHEN r.estado = 'completada' THEN 1 ELSE 0 END) AS completadas,
         COALESCE(SUM(r.valor_total), 0) AS ventas_total
       FROM reservas r
       ${where}`,
      params
    );

    const porPaquete = await this.database.ejecutarConsulta(
      `SELECT p.nombre AS paquete, COUNT(r.id_reserva) AS reservas, COALESCE(SUM(r.valor_total), 0) AS ventas
       FROM reservas r
       LEFT JOIN paquetes_turisticos p ON p.id_paquete = r.id_paquete
       ${where}
       GROUP BY r.id_paquete, p.nombre
       ORDER BY reservas DESC
       LIMIT 10`,
      params
    );

    return {
      resumen: resumen[0],
      top_paquetes: porPaquete,
      formato: query.formato ?? 'json'
    };
  }

  async reporteProveedores(query) {
    const condiciones = [];
    const params = [];

    if (query.desde) {
      condiciones.push('r.created_at >= ?');
      params.push(new Date(query.desde));
    }
    if (query.hasta) {
      condiciones.push('r.created_at <= ?');
      params.push(new Date(query.hasta));
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const proveedores = await this.database.ejecutarConsulta(
      `SELECT pv.id_proveedor, pv.nombre AS proveedor,
              COUNT(DISTINCT r.id_reserva) AS reservas_asociadas
       FROM proveedores pv
       LEFT JOIN servicios_proveedor sv ON sv.id_proveedor = pv.id_proveedor
       LEFT JOIN servicios_paquete sp ON sp.id_servicio_proveedor = sv.id_servicio_proveedor
       LEFT JOIN reservas r ON r.id_paquete = sp.id_paquete ${where}
       GROUP BY pv.id_proveedor, pv.nombre
       ORDER BY reservas_asociadas DESC`,
      params
    );

    return {
      proveedores,
      formato: query.formato ?? 'json'
    };
  }
}

module.exports = DesempenoServices;
