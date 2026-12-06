// ==========================================================
// services/ClientesServices.js
// HU-66: Registro y gestion de clientes (CRM)
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');
const { LIMITES } = require('../utils/constants');

class ClientesServices {
  constructor() {
    this.database = new Database();
  }

  // ---- Creacion ----

  async crearCliente(data) {
    const { tipo_documento, numero_documento, nombre_completo, correo, celular,
            fecha_nacimiento, ciudad, preferencias, acepta_tratamiento_datos, id_usuario } = data;

    const tiposDoc = ['CC', 'CE', 'PAS', 'TI'];
    if (!tipo_documento || !tiposDoc.includes(tipo_documento)) {
      throw AppError.validacion(`El tipo_documento debe ser uno de: ${tiposDoc.join(', ')}.`);
    }
    if (!numero_documento || typeof numero_documento !== 'string' || numero_documento.trim().length === 0) {
      throw AppError.validacion('El numero_documento es obligatorio.');
    }
    if (!nombre_completo || typeof nombre_completo !== 'string' || nombre_completo.trim().length === 0) {
      throw AppError.validacion('El nombre_completo es obligatorio.');
    }
    if (!correo || typeof correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      throw AppError.validacion('El correo electronico no es valido.');
    }
    if (celular && !/^\d{10}$/.test(celular)) {
      throw AppError.validacion('El celular debe tener exactamente 10 digitos.');
    }

    const fechaAceptacion = acepta_tratamiento_datos ? new Date() : null;

    const result = await this.database.ejecutarConsulta(
      `INSERT INTO clientes
        (id_usuario, tipo_documento, numero_documento, nombre_completo, correo, celular,
         fecha_nacimiento, ciudad, preferencias, acepta_tratamiento_datos, fecha_aceptacion)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_usuario ?? null,
        tipo_documento,
        numero_documento.trim(),
        nombre_completo.trim(),
        correo.trim().toLowerCase(),
        celular ?? null,
        fecha_nacimiento ?? null,
        ciudad ?? null,
        preferencias ?? null,
        acepta_tratamiento_datos ? 1 : 0,
        fechaAceptacion
      ]
    );

    return this.obtenerPorId(result.insertId);
  }

  // ---- Listado ----

  async listar(query) {
    const pagina = Math.max(1, parseInt(query.pagina ?? query.page, 10) || LIMITES.PAGINA_DEFECTO);
    const limite = Math.min(
      parseInt(query.limite ?? query.limit, 10) || LIMITES.LIMITE_DEFECTO,
      LIMITES.LIMITE_MAXIMO
    );
    const offset = (pagina - 1) * limite;

    const condiciones = [];
    const params = [];

    if (query.q) {
      condiciones.push('(c.nombre_completo LIKE ? OR c.correo LIKE ? OR c.numero_documento LIKE ?)');
      const like = `%${query.q}%`;
      params.push(like, like, like);
    }

    if (query.categoria) {
      const catId = parseInt(query.categoria, 10);
      if (!Number.isInteger(catId) || catId <= 0) {
        throw AppError.validacion('El filtro "categoria" debe ser un numero entero positivo.');
      }
      condiciones.push('EXISTS (SELECT 1 FROM cliente_categorias cc WHERE cc.id_cliente = c.id_cliente AND cc.id_categoria = ?)');
      params.push(catId);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [countRow] = await this.database.ejecutarConsulta(
      `SELECT COUNT(*) AS total FROM clientes c ${where}`,
      params
    );
    const total = countRow.total;

    const filas = await this.database.ejecutarConsulta(
      `SELECT c.id_cliente, c.id_usuario, c.tipo_documento, c.numero_documento,
              c.nombre_completo, c.correo, c.celular, c.fecha_nacimiento,
              c.ciudad, c.preferencias, c.acepta_tratamiento_datos, c.fecha_aceptacion,
              c.created_at, c.updated_at
       FROM clientes c ${where}
       ORDER BY c.nombre_completo ASC
       LIMIT ? OFFSET ?`,
      [...params, limite, offset]
    );

    return { filas, total, pagina, limite };
  }

  // ---- Detalle ----

  async obtenerPorId(id) {
    const rows = await this.database.ejecutarConsulta(
      `SELECT c.*, GROUP_CONCAT(ci.nombre ORDER BY ci.nombre SEPARATOR ', ') AS categorias
       FROM clientes c
       LEFT JOIN cliente_categorias cc ON cc.id_cliente = c.id_cliente
       LEFT JOIN categorias_interes ci ON ci.id_categoria = cc.id_categoria
       WHERE c.id_cliente = ?
       GROUP BY c.id_cliente`,
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el cliente con id ${id}.`);
    }
    return rows[0];
  }

  async obtenerPorIdUsuario(idUsuario) {
    const rows = await this.database.ejecutarConsulta(
      `SELECT c.*, GROUP_CONCAT(ci.nombre ORDER BY ci.nombre SEPARATOR ', ') AS categorias
       FROM clientes c
       LEFT JOIN cliente_categorias cc ON cc.id_cliente = c.id_cliente
       LEFT JOIN categorias_interes ci ON ci.id_categoria = cc.id_categoria
       WHERE c.id_usuario = ?
       GROUP BY c.id_cliente`,
      [idUsuario]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado('No se encontro un cliente asociado a este usuario.');
    }
    return rows[0];
  }

  // ---- Actualizacion ----

  async actualizarCliente(id, data) {
    const rows = await this.database.ejecutarConsulta(
      'SELECT id_cliente FROM clientes WHERE id_cliente = ?',
      [id]
    );
    if (!rows || rows.length === 0) {
      throw AppError.noEncontrado(`No se encontro el cliente con id ${id}.`);
    }

    return this._actualizarDatos(id, data);
  }

  async actualizarPropioCliente(idUsuario, data) {
    const cliente = await this.obtenerPorIdUsuario(idUsuario);
    return this._actualizarDatos(cliente.id_cliente, data);
  }

  async _actualizarDatos(idCliente, data) {
    const campos = [];
    const valores = [];

    const actualizables = [
      'nombre_completo', 'correo', 'celular', 'fecha_nacimiento',
      'ciudad', 'preferencias', 'acepta_tratamiento_datos'
    ];

    for (const campo of actualizables) {
      if (data[campo] !== undefined) {
        if (campo === 'celular' && data[campo] && !/^\d{10}$/.test(data[campo])) {
          throw AppError.validacion('El celular debe tener exactamente 10 digitos.');
        }
        if (campo === 'correo' && data[campo] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data[campo])) {
          throw AppError.validacion('El correo electronico no es valido.');
        }
        if (campo === 'acepta_tratamiento_datos') {
          campos.push(`${campo} = ?`);
          valores.push(data[campo] ? 1 : 0);
          if (data[campo] && !campos.includes('fecha_aceptacion = ?')) {
            campos.push('fecha_aceptacion = ?');
            valores.push(new Date());
          }
        } else {
          campos.push(`${campo} = ?`);
          valores.push(data[campo]);
        }
      }
    }

    if (campos.length === 0) {
      throw AppError.validacion('Debe enviar al menos un campo a actualizar.');
    }

    valores.push(idCliente);
    await this.database.ejecutarConsulta(
      `UPDATE clientes SET ${campos.join(', ')} WHERE id_cliente = ?`,
      valores
    );

    return this.obtenerPorId(idCliente);
  }

  // ---- Historial ----

  async obtenerHistorial(id) {
    // Verificar que el cliente existe
    await this.obtenerPorId(id);

    const reservas = await this.database.ejecutarConsulta(
      `SELECT r.id_reserva, r.codigo, r.estado,
              r.created_at AS fecha_reserva, r.valor_total AS total,
              p.nombre AS paquete
       FROM reservas r
       LEFT JOIN paquetes_turisticos p ON p.id_paquete = r.id_paquete
       WHERE r.id_cliente = ?
       ORDER BY r.created_at DESC`,
      [id]
    );

    const interacciones = await this.database.ejecutarConsulta(
      `SELECT i.id_interaccion, i.tipo, i.descripcion, i.resultado, i.fecha_hora,
              u.nombre_completo AS usuario
       FROM interacciones i
       LEFT JOIN usuarios u ON u.id_usuario = i.id_usuario
       WHERE i.id_cliente = ?
       ORDER BY i.fecha_hora DESC`,
      [id]
    );

    const pqrs = await this.database.ejecutarConsulta(
      `SELECT id_pqr, radicado, tipo, estado, fecha_radicacion, fecha_respuesta
       FROM pqr
       WHERE id_cliente = ?
       ORDER BY fecha_radicacion DESC`,
      [id]
    );

    return { reservas, interacciones, pqrs };
  }

  // ---- Interacciones ----

  async registrarInteraccion(idCliente, data, idUsuario) {
    await this.obtenerPorId(idCliente);

    const tiposValidos = ['llamada', 'correo', 'reunion', 'encuesta', 'whatsapp'];
    if (!data.tipo || !tiposValidos.includes(data.tipo)) {
      throw AppError.validacion(`El tipo de interaccion debe ser uno de: ${tiposValidos.join(', ')}.`);
    }
    if (!data.descripcion || typeof data.descripcion !== 'string' || data.descripcion.trim().length === 0) {
      throw AppError.validacion('La descripcion de la interaccion es obligatoria.');
    }

    const result = await this.database.ejecutarConsulta(
      `INSERT INTO interacciones (id_cliente, id_usuario, tipo, descripcion, resultado, fecha_hora)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        idCliente,
        idUsuario ?? null,
        data.tipo,
        data.descripcion.trim(),
        data.resultado ?? null,
        data.fecha_hora ? new Date(data.fecha_hora) : new Date()
      ]
    );

    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM interacciones WHERE id_interaccion = ?',
      [result.insertId]
    );
    return rows[0];
  }

  // ---- Categorias de cliente ----

  async setCategorias(idCliente, categorias) {
    await this.obtenerPorId(idCliente);

    if (!Array.isArray(categorias)) {
      throw AppError.validacion('El campo "categorias" debe ser un array de ids.');
    }

    // Validar que todos son enteros positivos
    for (const catId of categorias) {
      if (!Number.isInteger(catId) || catId <= 0) {
        throw AppError.validacion('Cada elemento de "categorias" debe ser un entero positivo.');
      }
    }

    // Si hay categorias, verificar que existen
    if (categorias.length > 0) {
      const placeholders = categorias.map(() => '?').join(', ');
      const encontradas = await this.database.ejecutarConsulta(
        `SELECT id_categoria FROM categorias_interes WHERE id_categoria IN (${placeholders}) AND estado = 'activo'`,
        categorias
      );
      if (encontradas.length !== categorias.length) {
        throw AppError.validacion('Una o mas categorias no existen o no estan activas.');
      }
    }

    // Reemplazar todas (DELETE + INSERT en transaccion)
    const conn = await this.database.abrirConexion();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM cliente_categorias WHERE id_cliente = ?', [idCliente]);
      if (categorias.length > 0) {
        const rows = categorias.map(catId => [idCliente, catId]);
        await conn.query('INSERT INTO cliente_categorias (id_cliente, id_categoria) VALUES ?', [rows]);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    // Retornar cliente actualizado con categorias
    return this.obtenerPorId(idCliente);
  }

  // ---- Reservas propias ----

  async obtenerReservasCliente(idUsuario) {
    const cliente = await this.obtenerPorIdUsuario(idUsuario);

    const pagina = LIMITES.PAGINA_DEFECTO;
    const limite = LIMITES.LIMITE_MAXIMO;

    const reservas = await this.database.ejecutarConsulta(
      `SELECT r.id_reserva, r.codigo, r.estado,
              r.created_at AS fecha_reserva, r.valor_total AS total,
              p.nombre AS paquete, p.id_paquete
       FROM reservas r
       LEFT JOIN paquetes_turisticos p ON p.id_paquete = r.id_paquete
       WHERE r.id_cliente = ?
       ORDER BY r.created_at DESC`,
      [cliente.id_cliente]
    );

    return { reservas, cliente: { id_cliente: cliente.id_cliente, nombre_completo: cliente.nombre_completo } };
  }
}

module.exports = ClientesServices;
