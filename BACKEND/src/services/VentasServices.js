const Ventas = require('../models/Ventas');
const Database = require('../config/database');

class VentasServices {
    constructor() {
        this.ventas = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'ventas'.
     */
    async crearVenta(data) {
        try {
            const nuevaVenta = new Ventas(
                data.id ?? null,
                data.idReserva,
                data.idUsuario ?? null,
                data.monto,
                data.saldo,
                data.fechaVenta ?? new Date(),
                data.estado ?? 'pendiente',
                data.motivoAnulacion ?? null,
                data.reembolsoPendiente ?? 0,
                null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO ventas (id_reserva, id_usuario, monto, saldo, fecha_venta, estado, motivo_anulacion, reembolso_pendiente) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevaVenta.getIdReserva(),
                    nuevaVenta.getIdUsuario(),
                    nuevaVenta.getMonto(),
                    nuevaVenta.getSaldo(),
                    nuevaVenta.getFechaVenta(),
                    nuevaVenta.getEstado(),
                    nuevaVenta.getMotivoAnulacion(),
                    nuevaVenta.getReembolsoPendiente()
                ]
            );

            return {
                success: true,
                message: 'Venta creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Venta:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'ventas' como un array de objetos JSON.
     */
    async obtenerVentas() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM ventas');
            return rows.map(row => new Ventas(
                row.id_venta,
                row.id_reserva,
                row.id_usuario,
                row.monto,
                row.saldo,
                row.fecha_venta,
                row.estado,
                row.motivo_anulacion,
                row.reembolso_pendiente,
                row.reserva_activa,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Ventas:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'ventas' por su id.
     */
    async obtenerVentaPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM ventas WHERE id_venta = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Ventas(
                row.id_venta,
                row.id_reserva,
                row.id_usuario,
                row.monto,
                row.saldo,
                row.fecha_venta,
                row.estado,
                row.motivo_anulacion,
                row.reembolso_pendiente,
                row.reserva_activa,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Venta por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'ventas' y retorna el objeto actualizado como JSON.
     */
    async actualizarVenta(id, data) {
        try {
            const registroActualizado = new Ventas(
                id,
                data.idReserva,
                data.idUsuario ?? null,
                data.monto,
                data.saldo,
                data.fechaVenta ?? new Date(),
                data.estado ?? 'pendiente',
                data.motivoAnulacion ?? null,
                data.reembolsoPendiente ?? 0,
                null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE ventas SET id_reserva = ?, id_usuario = ?, monto = ?, saldo = ?, fecha_venta = ?, estado = ?, motivo_anulacion = ?, reembolso_pendiente = ? WHERE id_venta = ?',
                [
                    registroActualizado.getIdReserva(),
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getMonto(),
                    registroActualizado.getSaldo(),
                    registroActualizado.getFechaVenta(),
                    registroActualizado.getEstado(),
                    registroActualizado.getMotivoAnulacion(),
                    registroActualizado.getReembolsoPendiente(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Venta:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'ventas' y retorna true si la eliminación fue exitosa.
     */
    async eliminarVenta(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM ventas WHERE id_venta = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Venta:', error);
            throw error;
        }
    }
}

module.exports = VentasServices;
