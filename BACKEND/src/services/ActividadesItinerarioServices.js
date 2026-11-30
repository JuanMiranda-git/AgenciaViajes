const ActividadesItinerario = require('../models/ActividadesItinerario');
const Database = require('../config/database');

class ActividadesItinerarioServices {
    constructor() {
        this.actividadesItinerario = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'actividades_itinerario'.
     */
    async crearActividadItinerario(data) {
        try {
            const nuevaActividadItinerario = new ActividadesItinerario(
                data.id ?? null,
                data.idItinerario,
                data.dia,
                data.horaInicio,
                data.horaFin,
                data.actividad,
                data.lugar ?? null,
                data.idServicioProveedor ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO actividades_itinerario (id_itinerario, dia, hora_inicio, hora_fin, actividad, lugar, id_servicio_proveedor) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevaActividadItinerario.getIdItinerario(),
                    nuevaActividadItinerario.getDia(),
                    nuevaActividadItinerario.getHoraInicio(),
                    nuevaActividadItinerario.getHoraFin(),
                    nuevaActividadItinerario.getActividad(),
                    nuevaActividadItinerario.getLugar(),
                    nuevaActividadItinerario.getIdServicioProveedor()
                ]
            );

            return {
                success: true,
                message: 'ActividadItinerario creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear ActividadItinerario:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'actividades_itinerario' como un array de objetos JSON.
     */
    async obtenerActividadesItinerario() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM actividades_itinerario');
            return rows.map(row => new ActividadesItinerario(
                row.id_actividad_itinerario,
                row.id_itinerario,
                row.dia,
                row.hora_inicio,
                row.hora_fin,
                row.actividad,
                row.lugar,
                row.id_servicio_proveedor,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener ActividadesItinerario:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'actividades_itinerario' por su id.
     */
    async obtenerActividadItinerarioPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM actividades_itinerario WHERE id_actividad_itinerario = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new ActividadesItinerario(
                row.id_actividad_itinerario,
                row.id_itinerario,
                row.dia,
                row.hora_inicio,
                row.hora_fin,
                row.actividad,
                row.lugar,
                row.id_servicio_proveedor,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener ActividadItinerario por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'actividades_itinerario' y retorna el objeto actualizado como JSON.
     */
    async actualizarActividadItinerario(id, data) {
        try {
            const registroActualizado = new ActividadesItinerario(
                id,
                data.idItinerario,
                data.dia,
                data.horaInicio,
                data.horaFin,
                data.actividad,
                data.lugar ?? null,
                data.idServicioProveedor ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE actividades_itinerario SET id_itinerario = ?, dia = ?, hora_inicio = ?, hora_fin = ?, actividad = ?, lugar = ?, id_servicio_proveedor = ? WHERE id_actividad_itinerario = ?',
                [
                    registroActualizado.getIdItinerario(),
                    registroActualizado.getDia(),
                    registroActualizado.getHoraInicio(),
                    registroActualizado.getHoraFin(),
                    registroActualizado.getActividad(),
                    registroActualizado.getLugar(),
                    registroActualizado.getIdServicioProveedor(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar ActividadItinerario:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'actividades_itinerario' y retorna true si la eliminación fue exitosa.
     */
    async eliminarActividadItinerario(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM actividades_itinerario WHERE id_actividad_itinerario = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar ActividadItinerario:', error);
            throw error;
        }
    }
}

module.exports = ActividadesItinerarioServices;
