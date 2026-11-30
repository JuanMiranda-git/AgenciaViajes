const Itinerarios = require('../models/Itinerarios');
const Database = require('../config/database');

class ItinerariosServices {
    constructor() {
        this.itinerarios = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'itinerarios'.
     */
    async crearItinerario(data) {
        try {
            const nuevoItinerario = new Itinerarios(
                data.id ?? null,
                data.idPaquete,
                data.nombre,
                data.descripcion ?? null,
                data.tipo,
                data.fechaInicio,
                data.fechaFin,
                null,
                data.precioPersona,
                data.estado ?? 'borrador',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO itinerarios (id_paquete, nombre, descripcion, tipo, fecha_inicio, fecha_fin, precio_persona, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoItinerario.getIdPaquete(),
                    nuevoItinerario.getNombre(),
                    nuevoItinerario.getDescripcion(),
                    nuevoItinerario.getTipo(),
                    nuevoItinerario.getFechaInicio(),
                    nuevoItinerario.getFechaFin(),
                    nuevoItinerario.getPrecioPersona(),
                    nuevoItinerario.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Itinerario creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Itinerario:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'itinerarios' como un array de objetos JSON.
     */
    async obtenerItinerarios() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM itinerarios');
            return rows.map(row => new Itinerarios(
                row.id_itinerario,
                row.id_paquete,
                row.nombre,
                row.descripcion,
                row.tipo,
                row.fecha_inicio,
                row.fecha_fin,
                row.duracion_dias,
                row.precio_persona,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Itinerarios:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'itinerarios' por su id.
     */
    async obtenerItinerarioPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM itinerarios WHERE id_itinerario = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Itinerarios(
                row.id_itinerario,
                row.id_paquete,
                row.nombre,
                row.descripcion,
                row.tipo,
                row.fecha_inicio,
                row.fecha_fin,
                row.duracion_dias,
                row.precio_persona,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Itinerario por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'itinerarios' y retorna el objeto actualizado como JSON.
     */
    async actualizarItinerario(id, data) {
        try {
            const registroActualizado = new Itinerarios(
                id,
                data.idPaquete,
                data.nombre,
                data.descripcion ?? null,
                data.tipo,
                data.fechaInicio,
                data.fechaFin,
                null,
                data.precioPersona,
                data.estado ?? 'borrador',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE itinerarios SET id_paquete = ?, nombre = ?, descripcion = ?, tipo = ?, fecha_inicio = ?, fecha_fin = ?, precio_persona = ?, estado = ? WHERE id_itinerario = ?',
                [
                    registroActualizado.getIdPaquete(),
                    registroActualizado.getNombre(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getTipo(),
                    registroActualizado.getFechaInicio(),
                    registroActualizado.getFechaFin(),
                    registroActualizado.getPrecioPersona(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Itinerario:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'itinerarios' y retorna true si la eliminación fue exitosa.
     */
    async eliminarItinerario(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM itinerarios WHERE id_itinerario = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Itinerario:', error);
            throw error;
        }
    }
}

module.exports = ItinerariosServices;
