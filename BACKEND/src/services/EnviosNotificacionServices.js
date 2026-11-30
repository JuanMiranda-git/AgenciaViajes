const EnviosNotificacion = require('../models/EnviosNotificacion');
const Database = require('../config/database');

class EnviosNotificacionServices {
    constructor() {
        this.enviosNotificacion = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'envios_notificacion'.
     */
    async crearEnvioNotificacion(data) {
        try {
            const nuevoEnvioNotificacion = new EnviosNotificacion(
                data.id ?? null,
                data.idPlantilla,
                data.idReserva,
                data.destinatario,
                data.fecha ?? new Date(),
                data.estado,
                data.error ?? null,
                data.intentos ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO envios_notificacion (id_plantilla, id_reserva, destinatario, fecha, estado, error, intentos) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoEnvioNotificacion.getIdPlantilla(),
                    nuevoEnvioNotificacion.getIdReserva(),
                    nuevoEnvioNotificacion.getDestinatario(),
                    nuevoEnvioNotificacion.getFecha(),
                    nuevoEnvioNotificacion.getEstado(),
                    nuevoEnvioNotificacion.getError(),
                    nuevoEnvioNotificacion.getIntentos()
                ]
            );

            return {
                success: true,
                message: 'EnvioNotificacion creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear EnvioNotificacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'envios_notificacion' como un array de objetos JSON.
     */
    async obtenerEnviosNotificacion() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM envios_notificacion');
            return rows.map(row => new EnviosNotificacion(
                row.id_envio,
                row.id_plantilla,
                row.id_reserva,
                row.destinatario,
                row.fecha,
                row.estado,
                row.error,
                row.intentos,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener EnviosNotificacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'envios_notificacion' por su id.
     */
    async obtenerEnvioNotificacionPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM envios_notificacion WHERE id_envio = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new EnviosNotificacion(
                row.id_envio,
                row.id_plantilla,
                row.id_reserva,
                row.destinatario,
                row.fecha,
                row.estado,
                row.error,
                row.intentos,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener EnvioNotificacion por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'envios_notificacion' y retorna el objeto actualizado como JSON.
     */
    async actualizarEnvioNotificacion(id, data) {
        try {
            const registroActualizado = new EnviosNotificacion(
                id,
                data.idPlantilla,
                data.idReserva,
                data.destinatario,
                data.fecha ?? new Date(),
                data.estado,
                data.error ?? null,
                data.intentos ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE envios_notificacion SET id_plantilla = ?, id_reserva = ?, destinatario = ?, fecha = ?, estado = ?, error = ?, intentos = ? WHERE id_envio = ?',
                [
                    registroActualizado.getIdPlantilla(),
                    registroActualizado.getIdReserva(),
                    registroActualizado.getDestinatario(),
                    registroActualizado.getFecha(),
                    registroActualizado.getEstado(),
                    registroActualizado.getError(),
                    registroActualizado.getIntentos(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar EnvioNotificacion:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'envios_notificacion' y retorna true si la eliminación fue exitosa.
     */
    async eliminarEnvioNotificacion(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM envios_notificacion WHERE id_envio = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar EnvioNotificacion:', error);
            throw error;
        }
    }
}

module.exports = EnviosNotificacionServices;
