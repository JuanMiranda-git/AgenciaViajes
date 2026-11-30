const Encuestas = require('../models/Encuestas');
const Database = require('../config/database');

class EncuestasServices {
    constructor() {
        this.encuestas = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'encuestas'.
     */
    async crearEncuesta(data) {
        try {
            const nuevaEncuesta = new Encuestas(
                data.id ?? null,
                data.idReserva,
                data.idCliente ?? null,
                data.anonima ?? 0,
                data.calificacionGeneral,
                data.calificacionTransporte ?? null,
                data.calificacionAlojamiento ?? null,
                data.calificacionItinerario ?? null,
                data.comentario ?? null,
                data.categoria ?? null,
                data.fecha ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO encuestas (id_reserva, id_cliente, anonima, calificacion_general, calificacion_transporte, calificacion_alojamiento, calificacion_itinerario, comentario, categoria, fecha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevaEncuesta.getIdReserva(),
                    nuevaEncuesta.getIdCliente(),
                    nuevaEncuesta.getAnonima(),
                    nuevaEncuesta.getCalificacionGeneral(),
                    nuevaEncuesta.getCalificacionTransporte(),
                    nuevaEncuesta.getCalificacionAlojamiento(),
                    nuevaEncuesta.getCalificacionItinerario(),
                    nuevaEncuesta.getComentario(),
                    nuevaEncuesta.getCategoria(),
                    nuevaEncuesta.getFecha()
                ]
            );

            return {
                success: true,
                message: 'Encuesta creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Encuesta:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'encuestas' como un array de objetos JSON.
     */
    async obtenerEncuestas() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM encuestas');
            return rows.map(row => new Encuestas(
                row.id_encuesta,
                row.id_reserva,
                row.id_cliente,
                row.anonima,
                row.calificacion_general,
                row.calificacion_transporte,
                row.calificacion_alojamiento,
                row.calificacion_itinerario,
                row.comentario,
                row.categoria,
                row.fecha,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Encuestas:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'encuestas' por su id.
     */
    async obtenerEncuestaPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM encuestas WHERE id_encuesta = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Encuestas(
                row.id_encuesta,
                row.id_reserva,
                row.id_cliente,
                row.anonima,
                row.calificacion_general,
                row.calificacion_transporte,
                row.calificacion_alojamiento,
                row.calificacion_itinerario,
                row.comentario,
                row.categoria,
                row.fecha,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Encuesta por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'encuestas' y retorna el objeto actualizado como JSON.
     */
    async actualizarEncuesta(id, data) {
        try {
            const registroActualizado = new Encuestas(
                id,
                data.idReserva,
                data.idCliente ?? null,
                data.anonima ?? 0,
                data.calificacionGeneral,
                data.calificacionTransporte ?? null,
                data.calificacionAlojamiento ?? null,
                data.calificacionItinerario ?? null,
                data.comentario ?? null,
                data.categoria ?? null,
                data.fecha ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE encuestas SET id_reserva = ?, id_cliente = ?, anonima = ?, calificacion_general = ?, calificacion_transporte = ?, calificacion_alojamiento = ?, calificacion_itinerario = ?, comentario = ?, categoria = ?, fecha = ? WHERE id_encuesta = ?',
                [
                    registroActualizado.getIdReserva(),
                    registroActualizado.getIdCliente(),
                    registroActualizado.getAnonima(),
                    registroActualizado.getCalificacionGeneral(),
                    registroActualizado.getCalificacionTransporte(),
                    registroActualizado.getCalificacionAlojamiento(),
                    registroActualizado.getCalificacionItinerario(),
                    registroActualizado.getComentario(),
                    registroActualizado.getCategoria(),
                    registroActualizado.getFecha(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Encuesta:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'encuestas' y retorna true si la eliminación fue exitosa.
     */
    async eliminarEncuesta(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM encuestas WHERE id_encuesta = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Encuesta:', error);
            throw error;
        }
    }
}

module.exports = EncuestasServices;
