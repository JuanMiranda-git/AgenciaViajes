const PQR = require('../models/PQR');
const Database = require('../config/database');

class PQRServices {
    constructor() {
        this.pqr = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'pqr'.
     */
    async crearPQR(data) {
        try {
            const nuevoPQR = new PQR(
                data.id ?? null,
                data.radicado,
                data.idCliente,
                data.tipo,
                data.idReserva ?? null,
                data.descripcion,
                data.estado ?? 'radicada',
                data.respuesta ?? null,
                data.fechaRadicacion ?? new Date(),
                data.fechaRespuesta ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO pqr (radicado, id_cliente, tipo, id_reserva, descripcion, estado, respuesta, fecha_radicacion, fecha_respuesta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoPQR.getRadicado(),
                    nuevoPQR.getIdCliente(),
                    nuevoPQR.getTipo(),
                    nuevoPQR.getIdReserva(),
                    nuevoPQR.getDescripcion(),
                    nuevoPQR.getEstado(),
                    nuevoPQR.getRespuesta(),
                    nuevoPQR.getFechaRadicacion(),
                    nuevoPQR.getFechaRespuesta()
                ]
            );

            return {
                success: true,
                message: 'PQR creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear PQR:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'pqr' como un array de objetos JSON.
     */
    async obtenerPQR() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM pqr');
            return rows.map(row => new PQR(
                row.id_pqr,
                row.radicado,
                row.id_cliente,
                row.tipo,
                row.id_reserva,
                row.descripcion,
                row.estado,
                row.respuesta,
                row.fecha_radicacion,
                row.fecha_respuesta,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener PQR:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'pqr' por su id.
     */
    async obtenerPQRPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM pqr WHERE id_pqr = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new PQR(
                row.id_pqr,
                row.radicado,
                row.id_cliente,
                row.tipo,
                row.id_reserva,
                row.descripcion,
                row.estado,
                row.respuesta,
                row.fecha_radicacion,
                row.fecha_respuesta,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener PQR por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'pqr' y retorna el objeto actualizado como JSON.
     */
    async actualizarPQR(id, data) {
        try {
            const registroActualizado = new PQR(
                id,
                data.radicado,
                data.idCliente,
                data.tipo,
                data.idReserva ?? null,
                data.descripcion,
                data.estado ?? 'radicada',
                data.respuesta ?? null,
                data.fechaRadicacion ?? new Date(),
                data.fechaRespuesta ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE pqr SET radicado = ?, id_cliente = ?, tipo = ?, id_reserva = ?, descripcion = ?, estado = ?, respuesta = ?, fecha_radicacion = ?, fecha_respuesta = ? WHERE id_pqr = ?',
                [
                    registroActualizado.getRadicado(),
                    registroActualizado.getIdCliente(),
                    registroActualizado.getTipo(),
                    registroActualizado.getIdReserva(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getEstado(),
                    registroActualizado.getRespuesta(),
                    registroActualizado.getFechaRadicacion(),
                    registroActualizado.getFechaRespuesta(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar PQR:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'pqr' y retorna true si la eliminación fue exitosa.
     */
    async eliminarPQR(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM pqr WHERE id_pqr = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar PQR:', error);
            throw error;
        }
    }
}

module.exports = PQRServices;
