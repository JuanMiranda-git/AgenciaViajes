/**
 * services/PaquetesTuristicosServices.js
 * Logica de negocio para Paquetes Turisticos — Spec 004
 * HU-21 a HU-27, HU-29 (creacion de itinerario anidado), HU-49
 */

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class PaquetesTuristicosServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // Helpers
  // ----------------------------------------------------------------
  _parsearId(valor, campo = 'id') {
    const id = parseInt(valor, 10);
    if (!Number.isInteger(id) || id <= 0) {
      throw AppError.validacion(`El parametro "${campo}" debe ser un numero entero positivo.`);
    }
    return id;
  }

  async _obtenerPaquete(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT p.*, d.nombre AS nombre_destino
         FROM paquetes_turisticos p
         LEFT JOIN destinos d ON d.id_destino = p.id_destino
        WHERE p.id_paquete = ? LIMIT 1`,
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe un paquete turistico con id ${id}.`);
    }
    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-21 — Crear paquete
  // ----------------------------------------------------------------
  async crear({
    nombre, descripcion, destino_principal, tipo_destino,
    precio_base, fecha_inicio, fecha_fin, capacidad_maxima,
    id_destino
  }) {
    if (!nombre || nombre.trim().length < 3) {
      throw AppError.validacion('El campo "nombre" debe tener al menos 3 caracteres.');
    }
    if (nombre.trim().length > 100) {
      throw AppError.validacion('El campo "nombre" no puede superar 100 caracteres.');
    }
    if (!descripcion || descripcion.trim().length === 0) {
      throw AppError.validacion('El campo "descripcion" es obligatorio.');
    }
    if (!destino_principal || destino_principal.trim().length === 0) {
      throw AppError.validacion('El campo "destino_principal" es obligatorio.');
    }
    if (destino_principal.trim().length > 80) {
      throw AppError.validacion('El campo "destino_principal" no puede superar 80 caracteres.');
    }
    if (!['nacional', 'internacional'].includes(tipo_destino)) {
      throw AppError.validacion('El campo "tipo_destino" debe ser "nacional" o "internacional".');
    }
    const precioNum = parseFloat(precio_base);
    if (isNaN(precioNum) || precioNum <= 0) {
      throw AppError.validacion('El campo "precio_base" debe ser un numero mayor a 0.');
    }
    if (!fecha_inicio || !fecha_fin) {
      throw AppError.validacion('Los campos "fecha_inicio" y "fecha_fin" son obligatorios.');
    }
    if (fecha_fin < fecha_inicio) {
      throw AppError.validacion('La "fecha_fin" debe ser igual o posterior a "fecha_inicio".');
    }
    const capNum = parseInt(capacidad_maxima, 10);
    if (!Number.isInteger(capNum) || capNum < 1 || capNum > 9999) {
      throw AppError.validacion('El campo "capacidad_maxima" debe ser un entero entre 1 y 9999.');
    }

    // Verificar destino si se proporciona
    let idDestino = null;
    if (id_destino !== undefined && id_destino !== null) {
      idDestino = this._parsearId(id_destino, 'id_destino');
      const dest = await this.db.ejecutarConsulta(
        'SELECT id_destino FROM destinos WHERE id_destino = ? LIMIT 1',
        [idDestino]
      );
      if (dest.length === 0) {
        throw AppError.validacion(`No existe un destino con id ${idDestino}.`);
      }
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO paquetes_turisticos
         (nombre, descripcion, destino_principal, tipo_destino, precio_base,
          fecha_inicio, fecha_fin, capacidad_maxima, estado, id_destino)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'borrador', ?)`,
      [
        nombre.trim(), descripcion.trim(), destino_principal.trim(),
        tipo_destino, precioNum, fecha_inicio, fecha_fin, capNum, idDestino
      ]
    );

    return this._obtenerPaquete(result.insertId);
  }

  // ----------------------------------------------------------------
  // HU-22 / HU-23 — Listar y buscar paquetes
  // ----------------------------------------------------------------
  async listar({ q, estado, page, limit } = {}) {
    const pagina = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (q) {
      condiciones.push('(p.nombre LIKE ? OR p.destino_principal LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (estado) {
      condiciones.push('p.estado = ?');
      params.push(estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM paquetes_turisticos p ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT p.id_paquete, p.nombre, p.destino_principal, p.tipo_destino,
              p.precio_base, p.fecha_inicio, p.fecha_fin, p.capacidad_maxima,
              p.estado, p.id_destino, d.nombre AS nombre_destino,
              p.created_at, p.updated_at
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
  // HU-24 / HU-25 — Detalle de paquete (con servicios e itinerarios)
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const paquete = await this._obtenerPaquete(id);

    const servicios = await this.db.ejecutarConsulta(
      `SELECT sp.id_servicio_paquete, sp.tipo, sp.descripcion,
              sp.precio_incluido, sp.id_servicio_proveedor,
              sv.nombre AS nombre_servicio_proveedor,
              sp.created_at, sp.updated_at
         FROM servicios_paquete sp
         LEFT JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = sp.id_servicio_proveedor
        WHERE sp.id_paquete = ?
        ORDER BY sp.tipo, sp.id_servicio_paquete`,
      [id]
    );

    const itinerarios = await this.db.ejecutarConsulta(
      `SELECT id_itinerario, nombre, tipo, fecha_inicio, fecha_fin,
              duracion_dias, precio_persona, estado
         FROM itinerarios
        WHERE id_paquete = ?
        ORDER BY fecha_inicio`,
      [id]
    );

    return { ...paquete, servicios, itinerarios };
  }

  // ----------------------------------------------------------------
  // HU-24 — Editar paquete
  // ----------------------------------------------------------------
  async actualizar(id, {
    nombre, descripcion, destino_principal, tipo_destino,
    precio_base, fecha_inicio, fecha_fin, capacidad_maxima, id_destino
  }) {
    const actual = await this._obtenerPaquete(id);

    // Validaciones parciales — solo campos enviados
    const nuevoNombre = nombre !== undefined ? nombre.trim() : actual.nombre;
    const nuevaDesc = descripcion !== undefined ? descripcion.trim() : actual.descripcion;
    const nuevoDest = destino_principal !== undefined ? destino_principal.trim() : actual.destino_principal;
    const nuevoTipo = tipo_destino !== undefined ? tipo_destino : actual.tipo_destino;
    const nuevoPrecio = precio_base !== undefined ? parseFloat(precio_base) : parseFloat(actual.precio_base);
    const nuevaFechaI = fecha_inicio !== undefined ? fecha_inicio : actual.fecha_inicio;
    const nuevaFechaF = fecha_fin !== undefined ? fecha_fin : actual.fecha_fin;
    const nuevaCap = capacidad_maxima !== undefined ? parseInt(capacidad_maxima, 10) : actual.capacidad_maxima;

    if (nuevoNombre.length < 3 || nuevoNombre.length > 100) {
      throw AppError.validacion('El campo "nombre" debe tener entre 3 y 100 caracteres.');
    }
    if (!nuevaDesc || nuevaDesc.length === 0) {
      throw AppError.validacion('El campo "descripcion" es obligatorio.');
    }
    if (!nuevoDest || nuevoDest.length === 0 || nuevoDest.length > 80) {
      throw AppError.validacion('El campo "destino_principal" debe tener entre 1 y 80 caracteres.');
    }
    if (!['nacional', 'internacional'].includes(nuevoTipo)) {
      throw AppError.validacion('El campo "tipo_destino" debe ser "nacional" o "internacional".');
    }
    if (isNaN(nuevoPrecio) || nuevoPrecio <= 0) {
      throw AppError.validacion('El campo "precio_base" debe ser mayor a 0.');
    }
    if (nuevaFechaF < nuevaFechaI) {
      throw AppError.validacion('La "fecha_fin" debe ser igual o posterior a "fecha_inicio".');
    }
    if (!Number.isInteger(nuevaCap) || nuevaCap < 1 || nuevaCap > 9999) {
      throw AppError.validacion('El campo "capacidad_maxima" debe ser un entero entre 1 y 9999.');
    }

    // FR-009: no reducir capacidad por debajo de reservas activas
    const [reservasActivas] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total
         FROM reservas
        WHERE id_paquete = ? AND estado IN ('pendiente', 'confirmada')`,
      [id]
    );
    if (nuevaCap < reservasActivas.total) {
      throw AppError.conflicto(
        `No se puede reducir la capacidad a ${nuevaCap} porque hay ${reservasActivas.total} reservas activas.`
      );
    }

    // Validar destino si se proporciona
    let idDestino = actual.id_destino;
    if (id_destino !== undefined) {
      if (id_destino === null) {
        idDestino = null;
      } else {
        idDestino = this._parsearId(id_destino, 'id_destino');
        const dest = await this.db.ejecutarConsulta(
          'SELECT id_destino FROM destinos WHERE id_destino = ? LIMIT 1',
          [idDestino]
        );
        if (dest.length === 0) {
          throw AppError.validacion(`No existe un destino con id ${idDestino}.`);
        }
      }
    }

    await this.db.ejecutarConsulta(
      `UPDATE paquetes_turisticos
          SET nombre = ?, descripcion = ?, destino_principal = ?, tipo_destino = ?,
              precio_base = ?, fecha_inicio = ?, fecha_fin = ?, capacidad_maxima = ?,
              id_destino = ?
        WHERE id_paquete = ?`,
      [nuevoNombre, nuevaDesc, nuevoDest, nuevoTipo, nuevoPrecio,
        nuevaFechaI, nuevaFechaF, nuevaCap, idDestino, id]
    );

    return this._obtenerPaquete(id);
  }

  // ----------------------------------------------------------------
  // HU-26 — Cambiar estado
  // ----------------------------------------------------------------
  async cambiarEstado(id, { estado }) {
    const ESTADOS_VALIDOS = ['borrador', 'publicado', 'inactivo'];
    if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
      throw AppError.validacion(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
    }

    const actual = await this._obtenerPaquete(id);

    // Transiciones permitidas: borrador <-> publicado, publicado -> inactivo
    const transiciones = {
      borrador: ['publicado'],
      publicado: ['borrador', 'inactivo'],
      inactivo: []
    };

    if (!transiciones[actual.estado].includes(estado)) {
      throw AppError.conflicto(
        `No se puede cambiar de "${actual.estado}" a "${estado}". ` +
        `Transiciones permitidas desde ${actual.estado}: ${transiciones[actual.estado].join(', ') || 'ninguna'}.`
      );
    }

    // FR-014: no publicar sin al menos un itinerario activo
    if (estado === 'publicado') {
      const [conteo] = await this.db.ejecutarConsulta(
        `SELECT COUNT(*) AS total FROM itinerarios
          WHERE id_paquete = ? AND estado = 'activo'`,
        [id]
      );
      if (conteo.total === 0) {
        throw AppError.conflicto(
          'No se puede publicar el paquete sin al menos un itinerario en estado "activo".'
        );
      }
    }

    // FR-015: no inactivar con reservas confirmadas para fechas futuras
    if (estado === 'inactivo') {
      const [reservas] = await this.db.ejecutarConsulta(
        `SELECT COUNT(*) AS total
           FROM reservas r
           JOIN paquetes_turisticos p ON p.id_paquete = r.id_paquete
          WHERE r.id_paquete = ?
            AND r.estado = 'confirmada'
            AND p.fecha_fin >= CURDATE()`,
        [id]
      );
      if (reservas.total > 0) {
        throw AppError.conflicto(
          `No se puede inactivar el paquete porque tiene ${reservas.total} reserva(s) confirmada(s) con fechas futuras.`
        );
      }
    }

    await this.db.ejecutarConsulta(
      'UPDATE paquetes_turisticos SET estado = ? WHERE id_paquete = ?',
      [estado, id]
    );

    return this._obtenerPaquete(id);
  }

  // ----------------------------------------------------------------
  // HU-27 — Asociar servicio al paquete
  // ----------------------------------------------------------------
  async asociarServicio(idPaquete, { tipo, descripcion, precio_incluido, id_servicio_proveedor }) {
    await this._obtenerPaquete(idPaquete);

    const TIPOS_SERVICIO = ['vuelo', 'hotel', 'actividad', 'traslado', 'seguro', 'alimentacion'];
    if (!tipo || !TIPOS_SERVICIO.includes(tipo)) {
      throw AppError.validacion(`El campo "tipo" debe ser uno de: ${TIPOS_SERVICIO.join(', ')}.`);
    }

    const precio = precio_incluido !== undefined ? parseFloat(precio_incluido) : 0;
    if (isNaN(precio) || precio < 0) {
      throw AppError.validacion('El campo "precio_incluido" debe ser >= 0.');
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
      `INSERT INTO servicios_paquete
         (id_paquete, tipo, descripcion, precio_incluido, id_servicio_proveedor)
       VALUES (?, ?, ?, ?, ?)`,
      [idPaquete, tipo, descripcion || null, precio, idServicio]
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT sp.*, sv.nombre AS nombre_servicio_proveedor
         FROM servicios_paquete sp
         LEFT JOIN servicios_proveedor sv ON sv.id_servicio_proveedor = sp.id_servicio_proveedor
        WHERE sp.id_servicio_paquete = ? LIMIT 1`,
      [result.insertId]
    );

    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-27 — Eliminar servicio del paquete (hard delete)
  // ----------------------------------------------------------------
  async eliminarServicio(idPaquete, idServicioPaquete) {
    await this._obtenerPaquete(idPaquete);

    const filas = await this.db.ejecutarConsulta(
      'SELECT id_servicio_paquete FROM servicios_paquete WHERE id_servicio_paquete = ? AND id_paquete = ? LIMIT 1',
      [idServicioPaquete, idPaquete]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(
        `No existe un servicio con id ${idServicioPaquete} en el paquete ${idPaquete}.`
      );
    }

    await this.db.ejecutarConsulta(
      'DELETE FROM servicios_paquete WHERE id_servicio_paquete = ?',
      [idServicioPaquete]
    );

    return { eliminado: true };
  }

  // ----------------------------------------------------------------
  // HU-29 — Crear itinerario (anidado bajo paquete)
  // ----------------------------------------------------------------
  async crearItinerario(idPaquete, {
    nombre, descripcion, tipo, fecha_inicio, fecha_fin, precio_persona
  }) {
    await this._obtenerPaquete(idPaquete);

    if (!nombre || nombre.trim().length < 3) {
      throw AppError.validacion('El campo "nombre" del itinerario debe tener al menos 3 caracteres.');
    }
    if (nombre.trim().length > 100) {
      throw AppError.validacion('El campo "nombre" del itinerario no puede superar 100 caracteres.');
    }

    const TIPOS_ITINERARIO = ['familiar', 'aventura', 'romantico', 'cultural'];
    if (!tipo || !TIPOS_ITINERARIO.includes(tipo)) {
      throw AppError.validacion(`El campo "tipo" debe ser uno de: ${TIPOS_ITINERARIO.join(', ')}.`);
    }

    if (!fecha_inicio || !fecha_fin) {
      throw AppError.validacion('Los campos "fecha_inicio" y "fecha_fin" son obligatorios.');
    }
    if (fecha_fin < fecha_inicio) {
      throw AppError.validacion('La "fecha_fin" debe ser igual o posterior a "fecha_inicio".');
    }

    const precioNum = parseFloat(precio_persona);
    if (isNaN(precioNum) || precioNum <= 0) {
      throw AppError.validacion('El campo "precio_persona" debe ser mayor a 0.');
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO itinerarios
         (id_paquete, nombre, descripcion, tipo, fecha_inicio, fecha_fin, precio_persona, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'borrador')`,
      [idPaquete, nombre.trim(), descripcion || null, tipo, fecha_inicio, fecha_fin, precioNum]
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT i.*, p.nombre AS nombre_paquete
         FROM itinerarios i
         JOIN paquetes_turisticos p ON p.id_paquete = i.id_paquete
        WHERE i.id_itinerario = ? LIMIT 1`,
      [result.insertId]
    );

    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-49 — Listar transportes programados de un paquete
  // ----------------------------------------------------------------
  async listarTransportes(idPaquete) {
    await this._obtenerPaquete(idPaquete);

    const filas = await this.db.ejecutarConsulta(
      `SELECT pt.id_programacion, pt.id_transporte, pt.fecha_hora_salida,
              pt.punto_encuentro, pt.fecha_hora_regreso, pt.cupos_asignados,
              t.tipo_vehiculo, pr.nombre AS nombre_proveedor
         FROM programaciones_transporte pt
         JOIN transportes t ON t.id_transporte = pt.id_transporte
         JOIN proveedores pr ON pr.id_proveedor = t.id_proveedor
        WHERE pt.id_paquete = ?
        ORDER BY pt.fecha_hora_salida`,
      [idPaquete]
    );

    return filas;
  }

  // ----------------------------------------------------------------
  // HU-49 — Programar transporte para un paquete
  // ----------------------------------------------------------------
  async programarTransporte(idPaquete, {
    id_transporte, fecha_hora_salida, punto_encuentro,
    fecha_hora_regreso, cupos_asignados
  }) {
    await this._obtenerPaquete(idPaquete);

    const idTransporte = this._parsearId(id_transporte, 'id_transporte');
    const transp = await this.db.ejecutarConsulta(
      'SELECT id_transporte FROM transportes WHERE id_transporte = ? LIMIT 1',
      [idTransporte]
    );
    if (transp.length === 0) {
      throw AppError.validacion(`No existe un transporte con id ${idTransporte}.`);
    }

    if (!fecha_hora_salida || !fecha_hora_regreso) {
      throw AppError.validacion('Los campos "fecha_hora_salida" y "fecha_hora_regreso" son obligatorios.');
    }
    if (fecha_hora_regreso < fecha_hora_salida) {
      throw AppError.validacion('"fecha_hora_regreso" debe ser posterior a "fecha_hora_salida".');
    }

    if (!punto_encuentro || punto_encuentro.trim().length === 0) {
      throw AppError.validacion('El campo "punto_encuentro" es obligatorio.');
    }
    if (punto_encuentro.trim().length > 150) {
      throw AppError.validacion('El campo "punto_encuentro" no puede superar 150 caracteres.');
    }

    const cupos = parseInt(cupos_asignados, 10);
    if (isNaN(cupos) || cupos < 0) {
      throw AppError.validacion('"cupos_asignados" debe ser un entero >= 0.');
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO programaciones_transporte
         (id_transporte, id_paquete, fecha_hora_salida, punto_encuentro, fecha_hora_regreso, cupos_asignados)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [idTransporte, idPaquete, fecha_hora_salida, punto_encuentro.trim(), fecha_hora_regreso, cupos]
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT pt.*, t.tipo_vehiculo
         FROM programaciones_transporte pt
         JOIN transportes t ON t.id_transporte = pt.id_transporte
        WHERE pt.id_programacion = ? LIMIT 1`,
      [result.insertId]
    );

    return filas[0];
  }
}

module.exports = PaquetesTuristicosServices;
