const ConfiguracionNotificaciones = require('../models/ConfiguracionNotificaciones');
const Database = require('../config/database');

class ConfiguracionNotificacionesServices {
    constructor() {
        this.configuracionesNotificacion = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'configuracion_notificaciones'.
     */
    async crearConfiguracionNotificacion(data) {
        try {
            const nuevaConfiguracionNotificacion = new ConfiguracionNotificaciones(
                data.id ?? null,
                data.notificacionesGlobales ?? 1,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO configuracion_notificaciones (notificaciones_globales) VALUES (?)',
                [
                    nuevaConfiguracionNotificacion.getNotificacionesGlobales()
                ]
            );

            return {
                success: true,
                message: 'ConfiguracionNotificacion creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear ConfiguracionNotificacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'configuracion_notificaciones' como un array de objetos JSON.
     */
    async obtenerConfiguracionesNotificacion() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM configuracion_notificaciones');
            return rows.map(row => new ConfiguracionNotificaciones(
                row.id_configuracion,
                row.notificaciones_globales,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener ConfiguracionesNotificacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'configuracion_notificaciones' por su id.
     */
    async obtenerConfiguracionNotificacionPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM configuracion_notificaciones WHERE id_configuracion = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new ConfiguracionNotificaciones(
                row.id_configuracion,
                row.notificaciones_globales,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener ConfiguracionNotificacion por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'configuracion_notificaciones' y retorna el objeto actualizado como JSON.
     */
    async actualizarConfiguracionNotificacion(id, data) {
        try {
            const registroActualizado = new ConfiguracionNotificaciones(
                id,
                data.notificacionesGlobales ?? 1,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE configuracion_notificaciones SET notificaciones_globales = ? WHERE id_configuracion = ?',
                [
                    registroActualizado.getNotificacionesGlobales(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar ConfiguracionNotificacion:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'configuracion_notificaciones' y retorna true si la eliminación fue exitosa.
     */
    async eliminarConfiguracionNotificacion(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM configuracion_notificaciones WHERE id_configuracion = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar ConfiguracionNotificacion:', error);
            throw error;
        }
    }
}

module.exports = ConfiguracionNotificacionesServices;
