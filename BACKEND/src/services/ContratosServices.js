// ==========================================================
// services/ContratosServices.js
// Logica de negocio para el recurso "contratos".
// Specs 007 — HU-41, HU-42, HU-43, HU-44
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class ContratosServices {
  constructor() {
    this.db = new Database();
  }

  // ----------------------------------------------------------------
  // HU-41: Registrar contrato
  // ----------------------------------------------------------------
  async crearContrato(data) {
    const { id_proveedor, fecha_inicio, fecha_fin, condiciones, valor_pactado, documento_url, estado } = data;
    let { codigo } = data;

    if (!id_proveedor || !fecha_inicio || !fecha_fin || !condiciones) {
      throw AppError.validacion('Los campos id_proveedor, fecha_inicio, fecha_fin y condiciones son obligatorios.');
    }

    if (new Date(fecha_fin) <= new Date(fecha_inicio)) {
      throw AppError.validacion('La fecha_fin debe ser posterior a la fecha_inicio.');
    }

    // Generar codigo si no viene
    if (!codigo) {
      codigo = await this._generarCodigo();
    } else {
      // Verificar que el codigo no este duplicado
      const duplicado = await this.db.ejecutarConsulta(
        'SELECT id_contrato FROM contratos WHERE codigo = ? LIMIT 1',
        [codigo]
      );
      if (duplicado.length > 0) {
        throw AppError.conflicto(`Ya existe un contrato con el codigo "${codigo}".`);
      }
    }

    // FR-003: No puede existir otro contrato en_ejecucion para el mismo proveedor
    // con rango de fechas solapado
    const solapado = await this.db.ejecutarConsulta(
      `SELECT id_contrato FROM contratos
        WHERE id_proveedor = ?
          AND estado = 'en_ejecucion'
          AND NOT (fecha_fin < ? OR fecha_inicio > ?)
        LIMIT 1`,
      [id_proveedor, fecha_inicio, fecha_fin]
    );

    if (solapado.length > 0) {
      throw AppError.conflicto(
        'Ya existe un contrato en ejecucion para este proveedor en el rango de fechas indicado.'
      );
    }

    const estadoFinal = estado ?? 'en_ejecucion';
    const estadosValidos = ['en_ejecucion', 'finalizado', 'terminado_anticipadamente'];
    if (!estadosValidos.includes(estadoFinal)) {
      throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
    }

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO contratos
         (codigo, id_proveedor, fecha_inicio, fecha_fin, condiciones, valor_pactado, documento_url, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [codigo, id_proveedor, fecha_inicio, fecha_fin, condiciones, valor_pactado ?? null, documento_url ?? null, estadoFinal]
    );

    return this.obtenerPorId(result.insertId);
  }

  // ----------------------------------------------------------------
  // HU-42: Consultar contratos (listado paginado con filtros)
  // ----------------------------------------------------------------
  async listarContratos({ page, limit, proveedor, estado, desde, hasta }) {
    const pagina = Math.max(1, parseInt(page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (proveedor) {
      condiciones.push('c.id_proveedor = ?');
      params.push(parseInt(proveedor, 10));
    }

    if (estado) {
      condiciones.push('c.estado = ?');
      params.push(estado);
    }

    if (desde) {
      condiciones.push('c.fecha_inicio >= ?');
      params.push(desde);
    }

    if (hasta) {
      condiciones.push('c.fecha_fin <= ?');
      params.push(hasta);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [{ total }] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM contratos c ${where}`,
      params
    );

    const rows = await this.db.ejecutarConsulta(
      `SELECT c.*, p.nombre AS proveedor_nombre
         FROM contratos c
         JOIN proveedores p ON p.id_proveedor = c.id_proveedor
        ${where}
        ORDER BY c.fecha_inicio DESC
        LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { data: rows.map(this._mapear), total, pagina, limite };
  }

  // ----------------------------------------------------------------
  // HU-42: Detalle contrato
  // ----------------------------------------------------------------
  async obtenerPorId(id) {
    const rows = await this.db.ejecutarConsulta(
      `SELECT c.*, p.nombre AS proveedor_nombre
         FROM contratos c
         JOIN proveedores p ON p.id_proveedor = c.id_proveedor
        WHERE c.id_contrato = ?
        LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      throw AppError.noEncontrado(`No existe un contrato con id ${id}.`);
    }

    const contrato = this._mapear(rows[0]);

    // Adjuntar otrosies
    const otrosies = await this.db.ejecutarConsulta(
      'SELECT * FROM otrosies WHERE id_contrato = ? ORDER BY numero ASC',
      [id]
    );
    contrato.otrosies = otrosies.map(this._mapearOtrosi);

    return contrato;
  }

  // ----------------------------------------------------------------
  // HU-43: Actualizar condiciones del contrato
  // ----------------------------------------------------------------
  async actualizarContrato(id, data) {
    await this.obtenerPorId(id); // lanza noEncontrado si no existe

    const { fecha_inicio, fecha_fin, condiciones, valor_pactado, documento_url, estado } = data;

    if (!fecha_inicio || !fecha_fin || !condiciones) {
      throw AppError.validacion('Los campos fecha_inicio, fecha_fin y condiciones son obligatorios.');
    }

    if (new Date(fecha_fin) <= new Date(fecha_inicio)) {
      throw AppError.validacion('La fecha_fin debe ser posterior a la fecha_inicio.');
    }

    if (estado) {
      const estadosValidos = ['en_ejecucion', 'finalizado', 'terminado_anticipadamente'];
      if (!estadosValidos.includes(estado)) {
        throw AppError.validacion(`El estado debe ser uno de: ${estadosValidos.join(', ')}.`);
      }
    }

    await this.db.ejecutarConsulta(
      `UPDATE contratos
          SET fecha_inicio = ?, fecha_fin = ?, condiciones = ?,
              valor_pactado = ?, documento_url = ?
              ${estado ? ', estado = ?' : ''}
        WHERE id_contrato = ?`,
      estado
        ? [fecha_inicio, fecha_fin, condiciones, valor_pactado ?? null, documento_url ?? null, estado, id]
        : [fecha_inicio, fecha_fin, condiciones, valor_pactado ?? null, documento_url ?? null, id]
    );

    return this.obtenerPorId(id);
  }

  // ----------------------------------------------------------------
  // HU-43: Registrar otrosi
  // ----------------------------------------------------------------
  async crearOtrosi(idContrato, data) {
    const contrato = await this.obtenerPorId(idContrato);

    // FR-008: No se puede agregar otrosi a contratos finalizados o terminados
    if (contrato.estado !== 'en_ejecucion') {
      throw AppError.conflicto(
        'No se puede registrar un otrosi en un contrato que no esta en ejecucion.'
      );
    }

    const { fecha, descripcion, nueva_fecha_fin, documento_url } = data;

    if (!fecha || !descripcion) {
      throw AppError.validacion('Los campos fecha y descripcion son obligatorios.');
    }

    if (nueva_fecha_fin && new Date(nueva_fecha_fin) <= new Date(contrato.fecha_fin)) {
      throw AppError.validacion('La nueva_fecha_fin del otrosi debe ser posterior a la fecha_fin actual del contrato.');
    }

    // Determinar numero consecutivo
    const [{ maximo }] = await this.db.ejecutarConsulta(
      'SELECT COALESCE(MAX(numero), 0) AS maximo FROM otrosies WHERE id_contrato = ?',
      [idContrato]
    );
    const numero = maximo + 1;

    const result = await this.db.ejecutarConsulta(
      `INSERT INTO otrosies (id_contrato, numero, fecha, descripcion, nueva_fecha_fin, documento_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [idContrato, numero, fecha, descripcion, nueva_fecha_fin ?? null, documento_url ?? null]
    );

    const rows = await this.db.ejecutarConsulta(
      'SELECT * FROM otrosies WHERE id_otrosi = ?',
      [result.insertId]
    );

    return this._mapearOtrosi(rows[0]);
  }

  // ----------------------------------------------------------------
  // HU-44: Contratos por vencer
  // ----------------------------------------------------------------
  async contratosProximosAVencer(dias) {
    const diasNum = Math.max(1, parseInt(dias, 10) || 30);

    const rows = await this.db.ejecutarConsulta(
      `SELECT c.*,
              p.nombre AS proveedor_nombre,
              COALESCE(MAX(o.nueva_fecha_fin), c.fecha_fin) AS fecha_vencimiento_efectiva
         FROM contratos c
         JOIN proveedores p ON p.id_proveedor = c.id_proveedor
         LEFT JOIN otrosies o ON o.id_contrato = c.id_contrato
        WHERE c.estado = 'en_ejecucion'
        GROUP BY c.id_contrato
       HAVING fecha_vencimiento_efectiva BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL ? DAY)
        ORDER BY fecha_vencimiento_efectiva ASC`,
      [diasNum]
    );

    return rows.map(row => ({
      ...this._mapear(row),
      fecha_vencimiento_efectiva: row.fecha_vencimiento_efectiva,
    }));
  }

  // ----------------------------------------------------------------
  // Helpers de generacion de codigo
  // ----------------------------------------------------------------
  async _generarCodigo() {
    const anio = new Date().getFullYear();
    const [{ n }] = await this.db.ejecutarConsulta(
      `SELECT COUNT(*) AS n FROM contratos WHERE codigo LIKE ?`,
      [`CT-${anio}-%`]
    );
    const secuencia = String(n + 1).padStart(4, '0');
    return `CT-${anio}-${secuencia}`;
  }

  // ----------------------------------------------------------------
  // Helpers de mapeo
  // ----------------------------------------------------------------
  _mapear(row) {
    return {
      id_contrato: row.id_contrato,
      codigo: row.codigo,
      id_proveedor: row.id_proveedor,
      proveedor_nombre: row.proveedor_nombre ?? undefined,
      fecha_inicio: row.fecha_inicio,
      fecha_fin: row.fecha_fin,
      condiciones: row.condiciones,
      valor_pactado: row.valor_pactado,
      documento_url: row.documento_url,
      estado: row.estado,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  _mapearOtrosi(row) {
    return {
      id_otrosi: row.id_otrosi,
      id_contrato: row.id_contrato,
      numero: row.numero,
      fecha: row.fecha,
      descripcion: row.descripcion,
      nueva_fecha_fin: row.nueva_fecha_fin,
      documento_url: row.documento_url,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }
}

module.exports = ContratosServices;
