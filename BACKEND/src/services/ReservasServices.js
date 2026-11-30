const Reservas = require('../models/Reservas');
const Database = require('../config/database');

class ReservasServices {
    constructor() {
        this.reservas = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'reservas'.
     */
    async crearReserva(data) {
        try {
            const nuevaReserva = new Reservas(
                data.id ?? null,
                data.codigo,
                data.idCliente,
                data.idPaquete,
                data.idProgramacion ?? null,
                data.idUsuario ?? null,
                data.valorTotal ?? 0,
                data.estado ?? 'pendiente',
                data.documentacionCompleta ?? 0,
                data.motivoCancelacion ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO reservas (codigo, id_cliente, id_paquete, id_programacion, id_usuario, valor_total, estado, documentacion_completa, motivo_cancelacion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevaReserva.getCodigo(),
                    nuevaReserva.getIdCliente(),
                    nuevaReserva.getIdPaquete(),
                    nuevaReserva.getIdProgramacion(),
                    nuevaReserva.getIdUsuario(),
                    nuevaReserva.getValorTotal(),
                    nuevaReserva.getEstado(),
                    nuevaReserva.getDocumentacionCompleta(),
                    nuevaReserva.getMotivoCancelacion()
                ]
            );

            return {
                success: true,
                message: 'Reserva creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Reserva:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'reservas' como un array de objetos JSON.
     */
    async obtenerReservas() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM reservas');
            return rows.map(row => new Reservas(
                row.id_reserva,
                row.codigo,
                row.id_cliente,
                row.id_paquete,
                row.id_programacion,
                row.id_usuario,
                row.valor_total,
                row.estado,
                row.documentacion_completa,
                row.motivo_cancelacion,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Reservas:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'reservas' por su id.
     */
    async obtenerReservaPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM reservas WHERE id_reserva = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Reservas(
                row.id_reserva,
                row.codigo,
                row.id_cliente,
                row.id_paquete,
                row.id_programacion,
                row.id_usuario,
                row.valor_total,
                row.estado,
                row.documentacion_completa,
                row.motivo_cancelacion,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Reserva por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'reservas' y retorna el objeto actualizado como JSON.
     */
    async actualizarReserva(id, data) {
        try {
            const registroActualizado = new Reservas(
                id,
                data.codigo,
                data.idCliente,
                data.idPaquete,
                data.idProgramacion ?? null,
                data.idUsuario ?? null,
                data.valorTotal ?? 0,
                data.estado ?? 'pendiente',
                data.documentacionCompleta ?? 0,
                data.motivoCancelacion ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE reservas SET codigo = ?, id_cliente = ?, id_paquete = ?, id_programacion = ?, id_usuario = ?, valor_total = ?, estado = ?, documentacion_completa = ?, motivo_cancelacion = ? WHERE id_reserva = ?',
                [
                    registroActualizado.getCodigo(),
                    registroActualizado.getIdCliente(),
                    registroActualizado.getIdPaquete(),
                    registroActualizado.getIdProgramacion(),
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getValorTotal(),
                    registroActualizado.getEstado(),
                    registroActualizado.getDocumentacionCompleta(),
                    registroActualizado.getMotivoCancelacion(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Reserva:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'reservas' y retorna true si la eliminación fue exitosa.
     */
    async eliminarReserva(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM reservas WHERE id_reserva = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Reserva:', error);
            throw error;
        }
    }
}

module.exports = ReservasServices;
