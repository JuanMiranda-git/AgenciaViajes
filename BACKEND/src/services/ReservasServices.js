/**
 * services/ReservasServices.js
 * Logica de negocio de Reservas — Spec 009
 * HU-50 a HU-54
 */

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class ReservasServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // Helpers privados
  // ----------------------------------------------------------------

  /**
   * Obtiene una reserva por id con datos de cliente y paquete.
   * Lanza noEncontrado si no existe.
   */
  async _obtenerReserva(id) {
    const filas = await this.db.ejecutarConsulta(
      `SELECT r.*,
              c.nombre_completo AS nombre_cliente,
              c.correo AS correo_cliente,
              pt.nombre AS nombre_paquete,
              pt.precio_base,
              pt.capacidad_maxima
         FROM reservas r
         JOIN clientes c ON c.id_cliente = r.id_cliente
         JOIN paquetes_turisticos pt ON pt.id_paquete = r.id_paquete
        WHERE r.id_reserva = ?
        LIMIT 1`,
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(`No existe una reserva con id ${id}.`);
    }
    return filas[0];
  }

  /**
   * Genera el codigo de reserva con formato RV-YYYY-NNNN.
   * Usa el maximo actual para el anno y lo incrementa en 1.
   */
  async _generarCodigo() {
    const anio = new Date().getFullYear();
    const prefijo = `RV-${anio}-`;
    const filas = await this.db.ejecutarConsulta(
      `SELECT COALESCE(MAX(CAST(SUBSTRING(codigo, 9) AS UNSIGNED)), 0) + 1 AS seq
         FROM reservas
        WHERE codigo LIKE ?`,
      [`${prefijo}%`]
    );
    const seq = filas[0].seq;
    return `${prefijo}${String(seq).padStart(4, '0')}`;
  }

  // ----------------------------------------------------------------
  // HU-50 — Crear reserva
  // ----------------------------------------------------------------
  async crear({
    id_cliente,
    id_paquete,
    id_programacion,
    pasajeros,
    documentacion_completa
  }, usuario) {
    // Validaciones basicas
    if (!id_cliente) {
      throw AppError.validacion('El campo "id_cliente" es obligatorio.');
    }
    if (!id_paquete) {
      throw AppError.validacion('El campo "id_paquete" es obligatorio.');
    }

    const idCliente = parseInt(id_cliente, 10);
    if (!Number.isInteger(idCliente) || idCliente <= 0) {
      throw AppError.validacion('El campo "id_cliente" debe ser un entero positivo.');
    }

    const idPaquete = parseInt(id_paquete, 10);
    if (!Number.isInteger(idPaquete) || idPaquete <= 0) {
      throw AppError.validacion('El campo "id_paquete" debe ser un entero positivo.');
    }

    // Verificar que el cliente exista
    const clientes = await this.db.ejecutarConsulta(
      'SELECT id_cliente FROM clientes WHERE id_cliente = ? LIMIT 1',
      [idCliente]
    );
    if (clientes.length === 0) {
      throw AppError.validacion(`No existe un cliente con id ${idCliente}.`);
    }

    // Verificar que el paquete exista y este publicado
    const paquetes = await this.db.ejecutarConsulta(
      'SELECT id_paquete, precio_base, capacidad_maxima, estado FROM paquetes_turisticos WHERE id_paquete = ? LIMIT 1',
      [idPaquete]
    );
    if (paquetes.length === 0) {
      throw AppError.validacion(`No existe un paquete turistico con id ${idPaquete}.`);
    }
    const paquete = paquetes[0];
    if (paquete.estado !== 'publicado') {
      throw AppError.conflicto('Solo se pueden crear reservas para paquetes en estado "publicado".');
    }

    // Validar programacion si se proporciona
    let idProgramacion = null;
    if (id_programacion !== undefined && id_programacion !== null) {
      idProgramacion = parseInt(id_programacion, 10);
      if (!Number.isInteger(idProgramacion) || idProgramacion <= 0) {
        throw AppError.validacion('El campo "id_programacion" debe ser un entero positivo.');
      }
      const prog = await this.db.ejecutarConsulta(
        'SELECT id_programacion FROM programaciones_transporte WHERE id_programacion = ? AND id_paquete = ? LIMIT 1',
        [idProgramacion, idPaquete]
      );
      if (prog.length === 0) {
        throw AppError.validacion(`No existe una programacion de transporte con id ${idProgramacion} para el paquete ${idPaquete}.`);
      }
    }

    // Validar pasajeros
    if (!Array.isArray(pasajeros) || pasajeros.length === 0) {
      throw AppError.validacion('Se requiere al menos un pasajero ("pasajeros" debe ser un arreglo no vacio).');
    }

    const tiposDocValidos = ['CC', 'TI', 'RC', 'CE', 'PAS'];
    for (let i = 0; i < pasajeros.length; i++) {
      const p = pasajeros[i];
      if (!p.nombre_completo || p.nombre_completo.trim().length === 0) {
        throw AppError.validacion(`El pasajero ${i + 1} debe tener "nombre_completo".`);
      }
      if (p.nombre_completo.trim().length > 100) {
        throw AppError.validacion(`El "nombre_completo" del pasajero ${i + 1} no puede superar 100 caracteres.`);
      }
      if (!tiposDocValidos.includes(p.tipo_documento)) {
        throw AppError.validacion(`El pasajero ${i + 1} tiene un "tipo_documento" invalido. Valores permitidos: ${tiposDocValidos.join(', ')}.`);
      }
      if (!p.numero_documento || p.numero_documento.trim().length === 0) {
        throw AppError.validacion(`El pasajero ${i + 1} debe tener "numero_documento".`);
      }
      if (p.numero_documento.trim().length > 20) {
        throw AppError.validacion(`El "numero_documento" del pasajero ${i + 1} no puede superar 20 caracteres.`);
      }
    }

    // Verificar duplicados de documento dentro del request
    const docs = pasajeros.map(p => p.numero_documento.trim());
    const docsUnicos = new Set(docs);
    if (docsUnicos.size !== docs.length) {
      throw AppError.validacion('No pueden haber pasajeros con el mismo numero de documento en la misma reserva.');
    }

    // Verificar cupo disponible: contar pasajeros de reservas pendientes/confirmadas para este paquete
    const [cuposUsados] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total
         FROM pasajeros pa
         JOIN reservas r ON r.id_reserva = pa.id_reserva
        WHERE r.id_paquete = ? AND r.estado IN ('pendiente', 'confirmada')`,
      [idPaquete]
    );
    const cuposOcupados = cuposUsados.total;
    const cuposNuevos = pasajeros.length;
    if (cuposOcupados + cuposNuevos > paquete.capacidad_maxima) {
      throw AppError.conflicto(
        `No hay suficiente cupo en el paquete. Capacidad maxima: ${paquete.capacidad_maxima}, ` +
        `cupos ocupados: ${cuposOcupados}, solicitados: ${cuposNuevos}.`
      );
    }

    // Generar codigo y calcular valor total
    const codigo = await this._generarCodigo();
    const valorTotal = parseFloat(paquete.precio_base) * cuposNuevos;
    const idUsuario = usuario ? (usuario.sub || usuario.id_usuario || null) : null;
    const docCompleta = documentacion_completa ? 1 : 0;

    // Crear reserva y pasajeros en una transaccion
    const conn = await this.db.abrirConexion();
    await conn.beginTransaction();
    let idReserva;
    try {
      const resInsert = await this.db.ejecutarConsulta(
        `INSERT INTO reservas
           (codigo, id_cliente, id_paquete, id_programacion, id_usuario,
            valor_total, estado, documentacion_completa)
         VALUES (?, ?, ?, ?, ?, ?, 'pendiente', ?)`,
        [codigo, idCliente, idPaquete, idProgramacion, idUsuario, valorTotal, docCompleta]
      );
      idReserva = resInsert.insertId;

      for (let i = 0; i < pasajeros.length; i++) {
        const p = pasajeros[i];
        const esPrincipal = i === 0 ? 1 : 0;
        await this.db.ejecutarConsulta(
          `INSERT INTO pasajeros
             (id_reserva, nombre_completo, tipo_documento, numero_documento,
              fecha_nacimiento, telefono, es_principal)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            idReserva,
            p.nombre_completo.trim(),
            p.tipo_documento,
            p.numero_documento.trim(),
            p.fecha_nacimiento || null,
            p.telefono || null,
            esPrincipal
          ]
        );
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await this.db.cerrarConexion();
    }

    return this.obtenerPorId(idReserva);
  }

  // ----------------------------------------------------------------
  // HU-51 — Panel de reservas (listado con filtros)
  // ----------------------------------------------------------------
  async listar({ page, limit, desde, hasta, estado, destino, cliente } = {}) {
    const pagina = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (desde) {
      condiciones.push('DATE(r.created_at) >= ?');
      params.push(desde);
    }
    if (hasta) {
      condiciones.push('DATE(r.created_at) <= ?');
      params.push(hasta);
    }
    if (estado) {
      condiciones.push('r.estado = ?');
      params.push(estado);
    }
    if (destino) {
      condiciones.push('(pt.nombre LIKE ? OR pt.destino_principal LIKE ?)');
      params.push(`%${destino}%`, `%${destino}%`);
    }
    if (cliente) {
      condiciones.push('(c.nombre_completo LIKE ? OR c.correo LIKE ?)');
      params.push(`%${cliente}%`, `%${cliente}%`);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total
         FROM reservas r
         JOIN clientes c ON c.id_cliente = r.id_cliente
         JOIN paquetes_turisticos pt ON pt.id_paquete = r.id_paquete
         ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT r.id_reserva, r.codigo, r.estado, r.valor_total,
              r.documentacion_completa, r.created_at, r.updated_at,
              c.id_cliente, c.nombre_completo AS nombre_cliente, c.correo AS correo_cliente,
              pt.id_paquete, pt.nombre AS nombre_paquete
         FROM reservas r
         JOIN clientes c ON c.id_cliente = r.id_cliente
         JOIN paquetes_turisticos pt ON pt.id_paquete = r.id_paquete
         ${where}
         ORDER BY r.created_at DESC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total: totales.total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-51 — Detalle de reserva
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const reserva = await this._obtenerReserva(id);

    const pasajeros = await this.db.ejecutarConsulta(
      `SELECT id_pasajero, nombre_completo, tipo_documento, numero_documento,
              fecha_nacimiento, telefono, es_principal
         FROM pasajeros
        WHERE id_reserva = ?
        ORDER BY es_principal DESC, id_pasajero ASC`,
      [id]
    );

    return { ...reserva, pasajeros };
  }

  // ----------------------------------------------------------------
  // HU-52 — Confirmar reserva
  // ----------------------------------------------------------------
  async confirmar(id, usuario) {
    const reserva = await this._obtenerReserva(id);

    if (reserva.estado === 'cancelada') {
      throw AppError.conflicto('No se puede confirmar una reserva cancelada.');
    }
    if (reserva.estado === 'finalizada') {
      throw AppError.conflicto('No se puede confirmar una reserva finalizada.');
    }
    if (reserva.estado === 'confirmada') {
      throw AppError.conflicto('La reserva ya esta confirmada.');
    }

    await this.db.ejecutarConsulta(
      `UPDATE reservas SET estado = 'confirmada' WHERE id_reserva = ?`,
      [id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-52 — Modificar reserva (PUT)
  // ----------------------------------------------------------------
  async actualizar(id, {
    id_programacion,
    documentacion_completa,
    pasajeros
  }) {
    const reserva = await this._obtenerReserva(id);

    if (reserva.estado === 'cancelada') {
      throw AppError.conflicto('No se puede modificar una reserva cancelada.');
    }
    if (reserva.estado === 'finalizada') {
      throw AppError.conflicto('No se puede modificar una reserva finalizada.');
    }

    const setCols = [];
    const params = [];

    // Actualizar programacion de transporte si se proporciona
    if (id_programacion !== undefined) {
      if (id_programacion === null) {
        setCols.push('id_programacion = NULL');
      } else {
        const idProg = parseInt(id_programacion, 10);
        if (!Number.isInteger(idProg) || idProg <= 0) {
          throw AppError.validacion('El campo "id_programacion" debe ser un entero positivo o null.');
        }
        const prog = await this.db.ejecutarConsulta(
          'SELECT id_programacion FROM programaciones_transporte WHERE id_programacion = ? AND id_paquete = ? LIMIT 1',
          [idProg, reserva.id_paquete]
        );
        if (prog.length === 0) {
          throw AppError.validacion(`No existe una programacion con id ${idProg} para este paquete.`);
        }
        setCols.push('id_programacion = ?');
        params.push(idProg);
      }
    }

    if (documentacion_completa !== undefined) {
      setCols.push('documentacion_completa = ?');
      params.push(documentacion_completa ? 1 : 0);
    }

    if (setCols.length > 0) {
      params.push(id);
      await this.db.ejecutarConsulta(
        `UPDATE reservas SET ${setCols.join(', ')} WHERE id_reserva = ?`,
        params
      );
    }

    // Actualizar pasajeros si se proporcionan
    if (Array.isArray(pasajeros) && pasajeros.length > 0) {
      const tiposDocValidos = ['CC', 'TI', 'RC', 'CE', 'PAS'];
      for (let i = 0; i < pasajeros.length; i++) {
        const p = pasajeros[i];
        if (!p.nombre_completo || p.nombre_completo.trim().length === 0) {
          throw AppError.validacion(`El pasajero ${i + 1} debe tener "nombre_completo".`);
        }
        if (!tiposDocValidos.includes(p.tipo_documento)) {
          throw AppError.validacion(`El pasajero ${i + 1} tiene un "tipo_documento" invalido.`);
        }
        if (!p.numero_documento || p.numero_documento.trim().length === 0) {
          throw AppError.validacion(`El pasajero ${i + 1} debe tener "numero_documento".`);
        }
      }

      // Verificar duplicados en el nuevo listado
      const docs = pasajeros.map(p => p.numero_documento.trim());
      const docsUnicos = new Set(docs);
      if (docsUnicos.size !== docs.length) {
        throw AppError.validacion('No pueden haber pasajeros con el mismo numero de documento.');
      }

      const conn = await this.db.abrirConexion();
      await conn.beginTransaction();
      try {
        // Eliminar pasajeros existentes y reinsertar
        await this.db.ejecutarConsulta(
          'DELETE FROM pasajeros WHERE id_reserva = ?',
          [id]
        );
        for (let i = 0; i < pasajeros.length; i++) {
          const p = pasajeros[i];
          const esPrincipal = i === 0 ? 1 : 0;
          await this.db.ejecutarConsulta(
            `INSERT INTO pasajeros
               (id_reserva, nombre_completo, tipo_documento, numero_documento,
                fecha_nacimiento, telefono, es_principal)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              id,
              p.nombre_completo.trim(),
              p.tipo_documento,
              p.numero_documento.trim(),
              p.fecha_nacimiento || null,
              p.telefono || null,
              esPrincipal
            ]
          );
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        await this.db.cerrarConexion();
      }
    }

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-52/54 — Cancelar reserva
  // ----------------------------------------------------------------
  async cancelar(id, { motivo_cancelacion }, usuario) {
    const reserva = await this._obtenerReserva(id);

    if (reserva.estado === 'finalizada') {
      throw AppError.conflicto('No se puede cancelar una reserva finalizada.');
    }
    if (reserva.estado === 'cancelada') {
      throw AppError.conflicto('La reserva ya esta cancelada.');
    }

    const motivo = motivo_cancelacion ? motivo_cancelacion.trim() : null;
    if (motivo && motivo.length > 200) {
      throw AppError.validacion('El "motivo_cancelacion" no puede superar 200 caracteres.');
    }

    await this.db.ejecutarConsulta(
      `UPDATE reservas SET estado = 'cancelada', motivo_cancelacion = ? WHERE id_reserva = ?`,
      [motivo, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-53 — Mis reservas (cliente autenticado)
  // ----------------------------------------------------------------
  async misReservas(usuario, { page, limit, estado } = {}) {
    // Buscar el cliente asociado al usuario autenticado
    const idUsuario = usuario.sub || usuario.id_usuario;
    const clientes = await this.db.ejecutarConsulta(
      'SELECT id_cliente FROM clientes WHERE id_usuario = ? LIMIT 1',
      [idUsuario]
    );
    if (clientes.length === 0) {
      throw AppError.noEncontrado('No se encontro una ficha de cliente asociada a tu usuario.');
    }
    const idCliente = clientes[0].id_cliente;

    const pagina = Math.max(1, parseInt(page) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(parseInt(limit) || LIMITES.LIMITE_DEFECTO, LIMITES.LIMITE_MAXIMO);
    const offset = (pagina - 1) * limite;

    const condiciones = ['r.id_cliente = ?'];
    const params = [idCliente];

    if (estado) {
      condiciones.push('r.estado = ?');
      params.push(estado);
    }

    const where = `WHERE ${condiciones.join(' AND ')}`;

    const [totales] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM reservas r ${where}`,
      params
    );

    const filas = await this.db.ejecutarConsulta(
      `SELECT r.id_reserva, r.codigo, r.estado, r.valor_total,
              r.documentacion_completa, r.created_at,
              pt.id_paquete, pt.nombre AS nombre_paquete
         FROM reservas r
         JOIN paquetes_turisticos pt ON pt.id_paquete = r.id_paquete
         ${where}
         ORDER BY r.created_at DESC
         LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total: totales.total, pagina, limite };
  }
}

module.exports = ReservasServices;
