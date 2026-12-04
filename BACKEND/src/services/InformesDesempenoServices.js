const InformesDesempeno = require('../models/InformesDesempeno');
const Database = require('../config/database');

class InformesDesempenoServices {
    constructor() {
        this.informesDesempeno = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'informes_desempeno'.
     */
    async crearInformeDesempeno(data) {
        try {
            const nuevoInformeDesempeno = new InformesDesempeno(
                data.id ?? null,
                data.titulo,
                data.periodoInicio,
                data.periodoFin,
                (data.metricas === undefined || data.metricas === null ? null : (typeof data.metricas === 'string' ? data.metricas : JSON.stringify(data.metricas))),
                data.recomendaciones ?? null,
                data.idUsuario ?? null,
                data.fechaGeneracion ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO informes_desempeno (titulo, periodo_inicio, periodo_fin, metricas, recomendaciones, id_usuario, fecha_generacion) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoInformeDesempeno.getTitulo(),
                    nuevoInformeDesempeno.getPeriodoInicio(),
                    nuevoInformeDesempeno.getPeriodoFin(),
                    nuevoInformeDesempeno.getMetricas(),
                    nuevoInformeDesempeno.getRecomendaciones(),
                    nuevoInformeDesempeno.getIdUsuario(),
                    nuevoInformeDesempeno.getFechaGeneracion()
                ]
            );

            return {
                success: true,
                message: 'InformeDesempeno creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear InformeDesempeno:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'informes_desempeno' como un array de objetos JSON.
     */
    async obtenerInformesDesempeno() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM informes_desempeno');
            return rows.map(row => new InformesDesempeno(
                row.id_informe,
                row.titulo,
                row.periodo_inicio,
                row.periodo_fin,
                row.metricas,
                row.recomendaciones,
                row.id_usuario,
                row.fecha_generacion,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener InformesDesempeno:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'informes_desempeno' por su id.
     */
    async obtenerInformeDesempenoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM informes_desempeno WHERE id_informe = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new InformesDesempeno(
                row.id_informe,
                row.titulo,
                row.periodo_inicio,
                row.periodo_fin,
                row.metricas,
                row.recomendaciones,
                row.id_usuario,
                row.fecha_generacion,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener InformeDesempeno por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'informes_desempeno' y retorna el objeto actualizado como JSON.
     */
    async actualizarInformeDesempeno(id, data) {
        try {
            const registroActualizado = new InformesDesempeno(
                id,
                data.titulo,
                data.periodoInicio,
                data.periodoFin,
                (data.metricas === undefined || data.metricas === null ? null : (typeof data.metricas === 'string' ? data.metricas : JSON.stringify(data.metricas))),
                data.recomendaciones ?? null,
                data.idUsuario ?? null,
                data.fechaGeneracion ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE informes_desempeno SET titulo = ?, periodo_inicio = ?, periodo_fin = ?, metricas = ?, recomendaciones = ?, id_usuario = ?, fecha_generacion = ? WHERE id_informe = ?',
                [
                    registroActualizado.getTitulo(),
                    registroActualizado.getPeriodoInicio(),
                    registroActualizado.getPeriodoFin(),
                    registroActualizado.getMetricas(),
                    registroActualizado.getRecomendaciones(),
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getFechaGeneracion(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar InformeDesempeno:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'informes_desempeno' y retorna true si la eliminación fue exitosa.
     */
    async eliminarInformeDesempeno(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM informes_desempeno WHERE id_informe = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar InformeDesempeno:', error);
            throw error;
        }
    }
}

module.exports = InformesDesempenoServices;
