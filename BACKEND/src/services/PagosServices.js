const Pagos = require('../models/Pagos');
const Database = require('../config/database');

class PagosServices {
    constructor() {
        this.pagos = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'pagos'.
     */
    async crearPago(data) {
        try {
            const nuevoPago = new Pagos(
                data.id ?? null,
                data.idVenta,
                data.metodo,
                data.valor,
                data.referencia ?? null,
                data.resultado,
                data.motivoRechazo ?? null,
                data.comprobanteNumero ?? null,
                data.fecha ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO pagos (id_venta, metodo, valor, referencia, resultado, motivo_rechazo, comprobante_numero, fecha) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoPago.getIdVenta(),
                    nuevoPago.getMetodo(),
                    nuevoPago.getValor(),
                    nuevoPago.getReferencia(),
                    nuevoPago.getResultado(),
                    nuevoPago.getMotivoRechazo(),
                    nuevoPago.getComprobanteNumero(),
                    nuevoPago.getFecha()
                ]
            );

            return {
                success: true,
                message: 'Pago creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Pago:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'pagos' como un array de objetos JSON.
     */
    async obtenerPagos() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM pagos');
            return rows.map(row => new Pagos(
                row.id_pago,
                row.id_venta,
                row.metodo,
                row.valor,
                row.referencia,
                row.resultado,
                row.motivo_rechazo,
                row.comprobante_numero,
                row.fecha,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Pagos:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'pagos' por su id.
     */
    async obtenerPagoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM pagos WHERE id_pago = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Pagos(
                row.id_pago,
                row.id_venta,
                row.metodo,
                row.valor,
                row.referencia,
                row.resultado,
                row.motivo_rechazo,
                row.comprobante_numero,
                row.fecha,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Pago por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'pagos' y retorna el objeto actualizado como JSON.
     */
    async actualizarPago(id, data) {
        try {
            const registroActualizado = new Pagos(
                id,
                data.idVenta,
                data.metodo,
                data.valor,
                data.referencia ?? null,
                data.resultado,
                data.motivoRechazo ?? null,
                data.comprobanteNumero ?? null,
                data.fecha ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE pagos SET id_venta = ?, metodo = ?, valor = ?, referencia = ?, resultado = ?, motivo_rechazo = ?, comprobante_numero = ?, fecha = ? WHERE id_pago = ?',
                [
                    registroActualizado.getIdVenta(),
                    registroActualizado.getMetodo(),
                    registroActualizado.getValor(),
                    registroActualizado.getReferencia(),
                    registroActualizado.getResultado(),
                    registroActualizado.getMotivoRechazo(),
                    registroActualizado.getComprobanteNumero(),
                    registroActualizado.getFecha(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Pago:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'pagos' y retorna true si la eliminación fue exitosa.
     */
    async eliminarPago(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM pagos WHERE id_pago = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Pago:', error);
            throw error;
        }
    }
}

module.exports = PagosServices;
