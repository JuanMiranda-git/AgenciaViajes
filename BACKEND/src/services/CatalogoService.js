/**
 * services/CatalogoService.js
 * Logica de negocio del catalogo publico — Spec 004
 * HU-28: listar paquetes publicados, detalle y disponibilidad (HU-50)
 * No requiere autenticacion.
 */

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class CatalogoService {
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

  // ----------------------------------------------------------------
  // HU-28 — Listar paquetes publicados (catalogo)
  // ----------------------------------------------------------------
  async listar({ destino, tipo, desde, hasta, precioMax, page, limit } = {}) {
    const pagina = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset = (pagina - 1) * limite;

    const condiciones = ["p.estado = 'publicado'"];
    const params = [];

    if (destino) {
      condiciones.push('p.destino_principal LIKE ?');
      params.push(`%${destino}%`);
    }
    if (tipo) {
      condiciones.push('p.tipo_destino = ?');
      params.push(tipo);
    }
    if (desde) {
      condiciones.push('p.fecha_inicio >= ?');
      params.push(desde);
    }
    if (hasta) {
      condiciones.push('p.fecha_fin <= ?');
      params.push(hasta);
    }
    if (precioMax) {
      const max = parseFloat(precioMax);
      if (!isNaN(max) && max > 0) {
        condiciones.push('p.precio_base <= ?');
        params.push(max);
      }
    }

    const where = `WHERE ${condiciones.join(' AND ')}`;

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM paquetes_turisticos p ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT p.id_paquete, p.nombre, p.descripcion, p.destino_principal,
              p.tipo_destino, p.precio_base, p.fecha_inicio, p.fecha_fin,
              p.capacidad_maxima, d.nombre AS nombre_destino
         FROM paquetes_turisticos p
         LEFT JOIN destinos d ON d.id_destino = p.id_destino
         ${where}
         ORDER BY p.nombre ASC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total: totales.total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-28 — Detalle de paquete publicado
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT p.id_paquete, p.nombre, p.descripcion, p.destino_principal,
              p.tipo_destino, p.precio_base, p.fecha_inicio, p.fecha_fin,
              p.capacidad_maxima, d.nombre AS nombre_destino
         FROM paquetes_turisticos p
         LEFT JOIN destinos d ON d.id_destino = p.id_destino
        WHERE p.id_paquete = ? AND p.estado = 'publicado' LIMIT 1`,
      [id]
    );

    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un paquete publicado con id ${id}.`);
    }

    const paquete = filas[0];

    // Incluir itinerarios activos
    const itinerarios = await this.db.ejecutarConsulta(
      `SELECT id_itinerario, nombre, descripcion, tipo, fecha_inicio, fecha_fin,
              duracion_dias, precio_persona
         FROM itinerarios
        WHERE id_paquete = ? AND estado = 'activo'
        ORDER BY fecha_inicio`,
      [id]
    );

    // Incluir servicios del paquete
    const servicios = await this.db.ejecutarConsulta(
      `SELECT sp.tipo, sp.descripcion, sp.precio_incluido,
              sv.nombre AS nombre_servicio_proveedor
         FROM servicios_paquete sp
         LEFT JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = sp.id_servicio_proveedor
        WHERE sp.id_paquete = ?
        ORDER BY sp.tipo`,
      [id]
    );

    return { ...paquete, itinerarios, servicios };
  }

  // ----------------------------------------------------------------
  // HU-50 — Disponibilidad de un paquete publicado
  // Disponibilidad = capacidad_maxima - cantidad de pasajeros en reservas
  // con estado 'pendiente' o 'confirmada'
  // ----------------------------------------------------------------
  async disponibilidad(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT p.id_paquete, p.nombre, p.capacidad_maxima
         FROM paquetes_turisticos p
        WHERE p.id_paquete = ? AND p.estado = 'publicado' LIMIT 1`,
      [id]
    );

    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un paquete publicado con id ${id}.`);
    }

    const paquete = filas[0];

    // Contar pasajeros en reservas activas
    const [conteo] = await this.db.ejecutarConsulta(
      `SELECT COUNT(ps.id_pasajero) AS ocupados
         FROM reservas r
         JOIN pasajeros ps ON ps.id_reserva = r.id_reserva
        WHERE r.id_paquete = ? AND r.estado IN ('pendiente', 'confirmada')`,
      [id]
    );

    const ocupados = conteo.ocupados || 0;
    const disponibles = Math.max(0, paquete.capacidad_maxima - ocupados);

    return {
      id_paquete: paquete.id_paquete,
      nombre: paquete.nombre,
      capacidad_maxima: paquete.capacidad_maxima,
      pasajeros_registrados: ocupados,
      cupos_disponibles: disponibles
    };
  }
}

module.exports = CatalogoService;
