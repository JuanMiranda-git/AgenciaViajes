/**
 * services/ItinerariosServices.js
 * Logica de negocio para Itinerarios — Spec 005
 * HU-30 a HU-35
 */

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class ItinerariosServices {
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

  async _obtenerItinerario(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT i.*, p.nombre AS nombre_paquete
         FROM itinerarios i
         JOIN paquetes_turisticos p ON p.id_paquete = i.id_paquete
        WHERE i.id_itinerario = ? LIMIT 1`,
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un itinerario con id ${id}.`);
    }
    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-30 / HU-31 — Listar y buscar itinerarios
  // ----------------------------------------------------------------
  async listar({ paquete, estado, page, limit } = {}) {
    const pagina = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (paquete) {
      const idPaquete = parseInt(paquete, 10);
      if (!isNaN(idPaquete) && idPaquete > 0) {
        condiciones.push('i.id_paquete = ?');
        params.push(idPaquete);
      } else {
        condiciones.push('p.nombre LIKE ?');
        params.push(`%${paquete}%`);
      }
    }
    if (estado) {
      condiciones.push('i.estado = ?');
      params.push(estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total
         FROM itinerarios i
         JOIN paquetes_turisticos p ON p.id_paquete = i.id_paquete
         ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT i.id_itinerario, i.id_paquete, p.nombre AS nombre_paquete,
              i.nombre, i.tipo, i.fecha_inicio, i.fecha_fin,
              i.duracion_dias, i.precio_persona, i.estado,
              i.created_at, i.updated_at
         FROM itinerarios i
         JOIN paquetes_turisticos p ON p.id_paquete = i.id_paquete
         ${where}
         ORDER BY i.fecha_inicio ASC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total: totales.total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-33 — Detalle de itinerario (con actividades)
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const itinerario = await this._obtenerItinerario(id);

    const actividades = await this.db.ejecutarConsulta(
      `SELECT ai.id_actividad_itinerario, ai.dia, ai.hora_inicio, ai.hora_fin,
              ai.actividad, ai.lugar, ai.id_servicio_proveedor,
              sv.nombre AS nombre_servicio_proveedor
         FROM actividades_itinerario ai
         LEFT JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = ai.id_servicio_proveedor
        WHERE ai.id_itinerario = ?
        ORDER BY ai.dia, ai.hora_inicio`,
      [id]
    );

    return { ...itinerario, actividades };
  }

  // ----------------------------------------------------------------
  // HU-32 — Editar itinerario
  // ----------------------------------------------------------------
  async actualizar(id, {
    nombre, descripcion, tipo, fecha_inicio, fecha_fin, precio_persona
  }) {
    const actual = await this._obtenerItinerario(id);

    const nuevoNombre = nombre !== undefined ? nombre.trim() : actual.nombre;
    const nuevaDesc = descripcion !== undefined ? descripcion : actual.descripcion;
    const nuevoTipo = tipo !== undefined ? tipo : actual.tipo;
    const nuevaFechaI = fecha_inicio !== undefined ? fecha_inicio : actual.fecha_inicio;
    const nuevaFechaF = fecha_fin !== undefined ? fecha_fin : actual.fecha_fin;
    const nuevoPrecio = precio_persona !== undefined ? parseFloat(precio_persona) : parseFloat(actual.precio_persona);

    if (nuevoNombre.length < 3 || nuevoNombre.length > 100) {
      throw AppError.validacion('El campo "nombre" debe tener entre 3 y 100 caracteres.');
    }

    const TIPOS_ITINERARIO = ['familiar', 'aventura', 'romantico', 'cultural'];
    if (!TIPOS_ITINERARIO.includes(nuevoTipo)) {
      throw AppError.validacion(`El campo "tipo" debe ser uno de: ${TIPOS_ITINERARIO.join(', ')}.`);
    }

    if (nuevaFechaF < nuevaFechaI) {
      throw AppError.validacion('La "fecha_fin" debe ser igual o posterior a "fecha_inicio".');
    }

    if (isNaN(nuevoPrecio) || nuevoPrecio <= 0) {
      throw AppError.validacion('El campo "precio_persona" debe ser mayor a 0.');
    }

    await this.db.ejecutarConsulta(
      `UPDATE itinerarios
          SET nombre = ?, descripcion = ?, tipo = ?,
              fecha_inicio = ?, fecha_fin = ?, precio_persona = ?
        WHERE id_itinerario = ?`,
      [nuevoNombre, nuevaDesc || null, nuevoTipo, nuevaFechaI, nuevaFechaF, nuevoPrecio, id]
    );

    return this._obtenerItinerario(id);
  }

  // ----------------------------------------------------------------
  // HU-34 — Cambiar estado del itinerario
  // ----------------------------------------------------------------
  async cambiarEstado(id, { estado }) {
    const ESTADOS_VALIDOS = ['borrador', 'activo', 'inactivo'];
    if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
      throw AppError.validacion(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
    }

    await this._obtenerItinerario(id);

    await this.db.ejecutarConsulta(
      'UPDATE itinerarios SET estado = ? WHERE id_itinerario = ?',
      [estado, id]
    );

    return this._obtenerItinerario(id);
  }

  // ----------------------------------------------------------------
  // HU-35 — Agregar actividad al itinerario
  // ----------------------------------------------------------------
  async agregarActividad(idItinerario, {
    dia, hora_inicio, hora_fin, actividad, lugar, id_servicio_proveedor
  }) {
    const itinerario = await this._obtenerItinerario(idItinerario);

    const diaNum = parseInt(dia, 10);
    if (!Number.isInteger(diaNum) || diaNum < 1) {
      throw AppError.validacion('El campo "dia" debe ser un entero >= 1.');
    }

    // Validar que el dia no supere la duracion del itinerario
    if (itinerario.duracion_dias && diaNum > itinerario.duracion_dias) {
      throw AppError.validacion(
        `El "dia" ${diaNum} supera la duracion del itinerario (${itinerario.duracion_dias} dias).`
      );
    }

    if (!hora_inicio || !hora_fin) {
      throw AppError.validacion('Los campos "hora_inicio" y "hora_fin" son obligatorios.');
    }
    if (hora_fin <= hora_inicio) {
      throw AppError.validacion('"hora_fin" debe ser posterior a "hora_inicio".');
    }

    if (!actividad || actividad.trim().length === 0) {
      throw AppError.validacion('El campo "actividad" es obligatorio.');
    }
    if (actividad.trim().length > 100) {
      throw AppError.validacion('El campo "actividad" no puede superar 100 caracteres.');
    }

    if (lugar && lugar.length > 120) {
      throw AppError.validacion('El campo "lugar" no puede superar 120 caracteres.');
    }

    let idServicio = null;
    if (id_servicio_proveedor !== undefined && id_servicio_proveedor !== null) {
      idServicio = this._parsearId(id_servicio_proveedor, 'id_servicio_proveedor');
      const sv = await this.db.ejecutarConsulta(
        'SELECT id_servicio_proveedor FROM servicios_proveedor WHERE id_servicio_proveedor = ? LIMIT 1',
        [idServicio]
      );
      if (sv.length === 0) {
        throw AppError.validacion(`No existe un servicio de proveedor con id ${idServicio}.`);
      }
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO actividades_itinerario
         (id_itinerario, dia, hora_inicio, hora_fin, actividad, lugar, id_servicio_proveedor)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [idItinerario, diaNum, hora_inicio, hora_fin, actividad.trim(), lugar || null, idServicio]
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT ai.*, sv.nombre AS nombre_servicio_proveedor
         FROM actividades_itinerario ai
         LEFT JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = ai.id_servicio_proveedor
        WHERE ai.id_actividad_itinerario = ? LIMIT 1`,
      [result.insertId]
    );

    return filas[0];
  }
}

module.exports = ItinerariosServices;
