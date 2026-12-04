const PlantillasNotificacion = require('../models/PlantillasNotificacion');
const Database = require('../config/database');

class PlantillasNotificacionServices {
    constructor() {
        this.plantillasNotificacion = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'plantillas_notificacion'.
     */
    async crearPlantillaNotificacion(data) {
        try {
            const nuevaPlantillaNotificacion = new PlantillasNotificacion(
                data.id ?? null,
                data.tipo,
                data.asunto,
                data.cuerpoHtml,
                data.activa ?? 1,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO plantillas_notificacion (tipo, asunto, cuerpo_html, activa) VALUES (?, ?, ?, ?)',
                [
                    nuevaPlantillaNotificacion.getTipo(),
                    nuevaPlantillaNotificacion.getAsunto(),
                    nuevaPlantillaNotificacion.getCuerpoHtml(),
                    nuevaPlantillaNotificacion.getActiva()
                ]
            );

            return {
                success: true,
                message: 'PlantillaNotificacion creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear PlantillaNotificacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'plantillas_notificacion' como un array de objetos JSON.
     */
    async obtenerPlantillasNotificacion() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM plantillas_notificacion');
            return rows.map(row => new PlantillasNotificacion(
                row.id_plantilla,
                row.tipo,
                row.asunto,
                row.cuerpo_html,
                row.activa,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener PlantillasNotificacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'plantillas_notificacion' por su id.
     */
    async obtenerPlantillaNotificacionPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM plantillas_notificacion WHERE id_plantilla = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new PlantillasNotificacion(
                row.id_plantilla,
                row.tipo,
                row.asunto,
                row.cuerpo_html,
                row.activa,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener PlantillaNotificacion por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'plantillas_notificacion' y retorna el objeto actualizado como JSON.
     */
    async actualizarPlantillaNotificacion(id, data) {
        try {
            const registroActualizado = new PlantillasNotificacion(
                id,
                data.tipo,
                data.asunto,
                data.cuerpoHtml,
                data.activa ?? 1,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE plantillas_notificacion SET tipo = ?, asunto = ?, cuerpo_html = ?, activa = ? WHERE id_plantilla = ?',
                [
                    registroActualizado.getTipo(),
                    registroActualizado.getAsunto(),
                    registroActualizado.getCuerpoHtml(),
                    registroActualizado.getActiva(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar PlantillaNotificacion:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'plantillas_notificacion' y retorna true si la eliminación fue exitosa.
     */
    async eliminarPlantillaNotificacion(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM plantillas_notificacion WHERE id_plantilla = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar PlantillaNotificacion:', error);
            throw error;
        }
    }
}

module.exports = PlantillasNotificacionServices;
