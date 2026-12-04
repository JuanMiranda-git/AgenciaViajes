/**
 * services/VentasServices.js
 * Logica de negocio de Ventas y Pagos — Spec 011
 * HU-59 a HU-62
 */

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class VentasServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // Helpers privados
  // ----------------------------------------------------------------

  /**
   * Obtiene una venta por id con datos de la reserva.
   * Lanza noEncontrado si no existe.
   */
  async _obtenerVenta(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT v.*,
              r.codigo AS codigo_reserva,
              r.estado AS estado_reserva,
              r.id_cliente,
              c.nombre_completo AS nombre_cliente
         FROM ventas v
         JOIN reservas r ON r.id_reserva = v.id_reserva
         JOIN clientes c ON c.id_cliente = r.id_cliente
        WHERE v.id_venta = ?
        LIMIT 1`,
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe una venta con id ${id}.`);
    }
    return filas[0];
  }

  // ----------------------------------------------------------------
  // HU-59 — Crear venta sobre reserva confirmada
  // ----------------------------------------------------------------
  async crear({ id_reserva, monto }, usuario) {
    if (!id_reserva) {
      throw AppError.validacion('El campo "id_reserva" es obligatorio.');
    }

    const idReserva = parseInt(id_reserva, 10);
    if (!Number.isInteger(idReserva) || idReserva <= 0) {
      throw AppError.validacion('El campo "id_reserva" debe ser un entero positivo.');
    }

    // Verificar que la reserva exista y este confirmada
    const reservas = await this.db.ejecutarConsulta(
      'SELECT id_reserva, estado, valor_total FROM reservas WHERE id_reserva = ? LIMIT 1',
      [idReserva]
    );
    if (reservas.length === 0) {
      throw AppError.noEncontrado(`No existe una reserva con id ${idReserva}.`);
    }
    const reserva = reservas[0];
    if (reserva.estado !== 'confirmada') {
      throw AppError.conflicto('Solo se puede registrar una venta sobre una reserva en estado "confirmada".');
    }

    // Validar monto si se proporciona (opcional al crear, se toma del valor_total de la reserva si no se da)
    let montoVenta;
    if (monto !== undefined && monto !== null) {
      montoVenta = parseFloat(monto);
      if (isNaN(montoVenta) || montoVenta <= 0) {
        throw AppError.validacion('El campo "monto" debe ser un numero mayor a 0.');
      }
    } else {
      montoVenta = parseFloat(reserva.valor_total);
    }

    const idUsuario = usuario ? (usuario.sub || usuario.id_usuario || null) : null;

    // Intentar insertar (la restriccion UNIQUE reserva_activa previene duplicados activos)
    const result = await this.db.ejecutarConsulta(
      `INSERT INTO ventas (id_reserva, id_usuario, monto, saldo, estado)
       VALUES (?, ?, ?, ?, 'pendiente')`,
      [idReserva, idUsuario, montoVenta, montoVenta]
    );

    return this.obtenerPorId(result.insertId);
  }

  // ----------------------------------------------------------------
  // HU-61 — Historial de ventas (con filtros)
  // ----------------------------------------------------------------
  async listar({ page, limit, desde, hasta, estado, metodo } = {}) {
    const pagina = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (desde) {
      condiciones.push('DATE(v.fecha_venta) >= ?');
      params.push(desde);
    }
    if (hasta) {
      condiciones.push('DATE(v.fecha_venta) <= ?');
      params.push(hasta);
    }
    if (estado) {
      condiciones.push('v.estado = ?');
      params.push(estado);
    }
    // Filtro por metodo de pago: requiere join con pagos
    if (metodo) {
      condiciones.push(
        'EXISTS (SELECT 1 FROM pagos p WHERE p.id_venta = v.id_venta AND p.metodo = ? AND p.resultado = \'aprobado\')'
      );
      params.push(metodo);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM ventas v ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT v.id_venta, v.id_reserva, v.monto, v.saldo, v.fecha_venta,
              v.estado, v.reembolso_pendiente, v.created_at,
              r.codigo AS codigo_reserva,
              c.nombre_completo AS nombre_cliente
         FROM ventas v
         JOIN reservas r ON r.id_reserva = v.id_reserva
         JOIN clientes c ON c.id_cliente = r.id_cliente
         ${where}
         ORDER BY v.fecha_venta DESC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total: totales.total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-61 — Detalle de venta
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const venta = await this._obtenerVenta(id);

    // Incluir pagos asociados
    const pagos = await this.db.ejecutarConsulta(
      `SELECT id_pago, metodo, valor, referencia, resultado,
              motivo_rechazo, comprobante_numero, fecha, created_at
         FROM pagos
        WHERE id_venta = ?
        ORDER BY fecha ASC`,
      [id]
    );

    return { ...venta, pagos };
  }

  // ----------------------------------------------------------------
  // HU-60 — Registrar pago/abono
  // ----------------------------------------------------------------
  async registrarPago(idVenta, {
    metodo,
    valor,
    referencia,
    resultado,
    motivo_rechazo,
    comprobante_numero
  }, usuario) {
    const venta = await this._obtenerVenta(idVenta);

    if (venta.estado === 'anulada') {
      throw AppError.conflicto('No se pueden registrar pagos sobre una venta anulada.');
    }
    if (venta.estado === 'pagada') {
      throw AppError.conflicto('La venta ya fue pagada en su totalidad.');
    }

    // Validar metodo de pago
    const metodosValidos = ['tarjeta', 'transferencia', 'efectivo'];
    if (!metodo || !metodosValidos.includes(metodo)) {
      throw AppError.validacion(`El campo "metodo" debe ser uno de: ${metodosValidos.join(', ')}.`);
    }

    // Referencia requerida excepto para efectivo
    if (metodo !== 'efectivo' && (!referencia || referencia.trim().length === 0)) {
      throw AppError.validacion(`El campo "referencia" es obligatorio para el metodo "${metodo}".`);
    }
    if (referencia && referencia.trim().length > 40) {
      throw AppError.validacion('El campo "referencia" no puede superar 40 caracteres.');
    }

    // Validar valor
    const valorNum = parseFloat(valor);
    if (isNaN(valorNum) || valorNum <= 0) {
      throw AppError.validacion('El campo "valor" debe ser un numero mayor a 0.');
    }

    // Validar resultado
    const resultadosValidos = ['aprobado', 'rechazado'];
    if (!resultado || !resultadosValidos.includes(resultado)) {
      throw AppError.validacion(`El campo "resultado" debe ser uno de: ${resultadosValidos.join(', ')}.`);
    }

    // FR-006: el valor no puede exceder el saldo pendiente (solo aplica para pagos aprobados)
    if (resultado === 'aprobado') {
      const saldoActual = parseFloat(venta.saldo);
      if (valorNum > saldoActual) {
        throw AppError.conflicto(
          `El valor del pago (${valorNum}) excede el saldo pendiente (${saldoActual}).`
        );
      }
    }

    if (motivo_rechazo && motivo_rechazo.trim().length > 150) {
      throw AppError.validacion('El campo "motivo_rechazo" no puede superar 150 caracteres.');
    }
    if (comprobante_numero && comprobante_numero.trim().length > 20) {
      throw AppError.validacion('El campo "comprobante_numero" no puede superar 20 caracteres.');
    }

    // Insertar pago
    const resInsert = await this.db.ejecutarConsulta(
      `INSERT INTO pagos
         (id_venta, metodo, valor, referencia, resultado, motivo_rechazo, comprobante_numero)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        idVenta,
        metodo,
        valorNum,
        referencia ? referencia.trim() : null,
        resultado,
        motivo_rechazo ? motivo_rechazo.trim() : null,
        comprobante_numero ? comprobante_numero.trim() : null
      ]
    );

    // FR-005: si el pago es aprobado, reducir saldo y marcar como pagada si llega a 0.
    // La columna saldo en el CASE ya refleja el valor actualizado por la asignacion anterior
    // (MySQL evalua SET de izquierda a derecha), por lo que comparamos directamente saldo <= 0.
    if (resultado === 'aprobado') {
      await this.db.ejecutarConsulta(
        `UPDATE ventas
            SET saldo = saldo - ?,
                estado = CASE WHEN saldo <= 0 THEN 'pagada' ELSE estado END
          WHERE id_venta = ?`,
        [valorNum, idVenta]
      );
    }

    // Retornar el pago registrado con la venta actualizada
    const pagoRows = await this.db.ejecutarConsulta(
      `SELECT id_pago, id_venta, metodo, valor, referencia, resultado,
              motivo_rechazo, comprobante_numero, fecha, created_at
         FROM pagos WHERE id_pago = ? LIMIT 1`,
      [resInsert.insertId]
    );

    const ventaActualizada = await this._obtenerVenta(idVenta);

    return {
      pago: pagoRows[0],
      venta: {
        id_venta: ventaActualizada.id_venta,
        saldo: ventaActualizada.saldo,
        estado: ventaActualizada.estado
      }
    };
  }

  // ----------------------------------------------------------------
  // HU-62 — Anular venta
  // ----------------------------------------------------------------
  async anular(id, { motivo_anulacion }, usuario) {
    const venta = await this._obtenerVenta(id);

    if (venta.estado === 'anulada') {
      throw AppError.conflicto('La venta ya esta anulada.');
    }

    if (!motivo_anulacion || motivo_anulacion.trim().length === 0) {
      throw AppError.validacion('El campo "motivo_anulacion" es obligatorio y no puede estar vacio.');
    }
    if (motivo_anulacion.trim().length > 200) {
      throw AppError.validacion('El campo "motivo_anulacion" no puede superar 200 caracteres.');
    }

    // Calcular reembolso pendiente = suma de pagos aprobados
    const [reembolso] = await this.db.ejecutarConsulta(
      `SELECT COALESCE(SUM(valor), 0) AS total
         FROM pagos
        WHERE id_venta = ? AND resultado = 'aprobado'`,
      [id]
    );
    const reembolsoPendiente = parseFloat(reembolso.total);

    // Anular la venta (la columna reserva_activa se actualiza automaticamente al ser GENERATED)
    await this.db.ejecutarConsulta(
      `UPDATE ventas
          SET estado = 'anulada',
              motivo_anulacion = ?,
              reembolso_pendiente = ?
        WHERE id_venta = ?`,
      [motivo_anulacion.trim(), reembolsoPendiente, id]
    );

    return this.obtenerPorId(id);
  }
}

module.exports = VentasServices;
