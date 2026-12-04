// ==========================================================
// services/PQRServices.js
// HU-67, HU-68: Gestion de PQR (Peticiones, Quejas, Reclamos, Sugerencias)
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class PQRServices {
  constructor() {
    this.database = new Database();
  }

  // ---- Generacion de radicado ----

  async _generarRadicado() {
    const anio = new Date().getFullYear();
    const prefix = `PQR-${anio}-`;
    const rows = await this.database.ejecutarConsulta(
      `SELECT MAX(CAST(SUBSTRING(radicado, ?) AS UNSIGNED)) AS ultimo
       FROM pqr
       WHERE radicado LIKE ?`,
      [prefix.length + 1, `${prefix}%`]
    );
    const ultimo = rows[0].ultimo ?? 0;
    const siguiente = ultimo + 1;
    return `${prefix}${String(siguiente).padStart(4, '0')}`;
  }

  // ---- Crear PQR ----

  async crearPQR(data, idClienteAuth = null) {
    const tiposValidos = ['peticion', 'queja', 'reclamo', 'sugerencia'];
    if (!data.tipo || !tiposValidos.includes(data.tipo)) {
      throw AppError.validacion(`El tipo debe ser uno de: ${tiposValidos.join(', ')}.`);
    }
    if (!data.descripcion || typeof data.descripcion !== 'string' || data.descripcion.trim().length === 0) {
      throw AppError.validacion('La descripcion es obligatoria.');
    }

    // Si viene del cliente autenticado, usar su id_cliente
    const idCliente = idClienteAuth ?? data.id_cliente;
    if (!idCliente) {
      throw AppError.validacion('El id_cliente es obligatorio.');
    }

    // Verificar que el cliente existe
    const clienteRows = await this.database.ejecutarConsulta(
      'SELECT id_cliente FROM clientes WHERE id_cliente = ?',
      [idCliente]
    );
    if (!clienteRows || clienteRows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el cliente con id ${idCliente}.`);
    }

    const radicado = await this._generarRadicado();

    const result = await this.database.ejecutarConsulta(
      `INSERT INTO pqr (radicado, id_cliente, tipo, id_reserva, descripcion, estado, fecha_radicacion)
       VALUES (?, ?, ?, ?, ?, 'radicada', NOW())`,
      [
        radicado,
        idCliente,
        data.tipo,
        data.id_reserva ?? null,
        data.descripcion.trim()
      ]
    );

    return this._obtenerPorId(result.insertId);
  }

  // ---- Listar PQRs (admin) ----

  async listar(query) {
    const pagina = Math.max(1, parseInt(query.pagina ?? query.page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(query.limite ?? query.limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const estadosValidos = ['radicada', 'en_tramite', 'respondida', 'cerrada'];
    const condiciones = [];
    const params = [];

    if (query.estado) {
      if (!estadosValidos.includes(query.estado)) {
        throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
      }
      condiciones.push('p.estado = ?');
      params.push(query.estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [countRow] = await this.database.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM pqr p ${where}`,
      params
    );
    const total = countRow.total;

    const filas = await this.database.ejecutarConsulta(
      `SELECT p.id_pqr, p.radicado, p.id_cliente, p.tipo, p.id_reserva,
              p.descripcion, p.estado, p.respuesta, p.fecha_radicacion, p.fecha_respuesta,
              c.nombre_completo AS cliente
       FROM pqr p
       LEFT JOIN clientes c ON c.id_cliente = p.id_cliente
       ${where}
       ORDER BY p.fecha_radicacion DESC
       LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total, pagina, limite };
  }

  // ---- PQRs del cliente autenticado ----

  async listarPropios(idUsuario) {
    const clienteRows = await this.database.ejecutarConsulta(
      'SELECT id_cliente FROM clientes WHERE id_usuario = ?',
      [idUsuario]
    );
    if (!clienteRows || clienteRows.length === 0) {
      throw AppError.noEncontrado('No se encontro un cliente asociado a este usuario.');
    }
    const idCliente = clienteRows[0].id_cliente;

    const filas = await this.database.ejecutarConsulta(
      `SELECT id_pqr, radicado, tipo, id_reserva, descripcion, estado, fecha_radicacion, fecha_respuesta
       FROM pqr
       WHERE id_cliente = ?
       ORDER BY fecha_radicacion DESC`,
      [idCliente]
    );

    return filas;
  }

  // ---- Responder PQR ----

  async responder(id, data) {
    const pqr = await this._obtenerPorId(id);

    if (['respondida', 'cerrada'].includes(pqr.estado)) {
      throw AppError.conflicto(`El PQR ya se encuentra en estado "${pqr.estado}" y no puede ser respondido nuevamente.`);
    }

    if (!data.respuesta || typeof data.respuesta !== 'string' || data.respuesta.trim().length === 0) {
      throw AppError.validacion('La respuesta es obligatoria.');
    }

    await this.database.ejecutarConsulta(
      `UPDATE pqr SET respuesta = ?, fecha_respuesta = NOW(), estado = 'respondida' WHERE id_pqr = ?`,
      [data.respuesta.trim(), id]
    );

    return this._obtenerPorId(id);
  }

  // ---- Cerrar PQR ----

  async cerrar(id) {
    const pqr = await this._obtenerPorId(id);

    if (pqr.estado === 'cerrada') {
      throw AppError.conflicto('El PQR ya se encuentra cerrado.');
    }

    if (pqr.estado === 'radicada') {
      throw AppError.conflicto('No se puede cerrar un PQR que aun no ha sido respondido.');
    }

    await this.database.ejecutarConsulta(
      `UPDATE pqr SET estado = 'cerrada' WHERE id_pqr = ?`,
      [id]
    );

    return this._obtenerPorId(id);
  }

  // ---- Helpers ----

  async _obtenerClienteIdPorUsuario(idUsuario) {
    const rows = await this.database.ejecutarConsulta(
      'SELECT id_cliente FROM clientes WHERE id_usuario = ?',
      [idUsuario]
    );
    if (!rows || rows.length === 0) return null;
    return rows[0].id_cliente;
  }

  async _obtenerPorId(id) {
    const rows = await this.database.ejecutarConsulta(
      `SELECT p.*, c.nombre_completo AS cliente
       FROM pqr p
       LEFT JOIN clientes c ON c.id_cliente = p.id_cliente
       WHERE p.id_pqr = ?`,
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el PQR con id ${id}.`);
    }
    return rows[0];
  }
}

module.exports = PQRServices;
