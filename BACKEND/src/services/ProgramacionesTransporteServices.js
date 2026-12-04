const ProgramacionesTransporte = require('../models/ProgramacionesTransporte');
const Database = require('../config/database');

class ProgramacionesTransporteServices {
    constructor() {
        this.programacionesTransporte = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'programaciones_transporte'.
     */
    async crearProgramacionTransporte(data) {
        try {
            const nuevaProgramacionTransporte = new ProgramacionesTransporte(
                data.id ?? null,
                data.idTransporte,
                data.idPaquete,
                data.fechaHoraSalida,
                data.puntoEncuentro,
                data.fechaHoraRegreso,
                data.cuposAsignados ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO programaciones_transporte (id_transporte, id_paquete, fecha_hora_salida, punto_encuentro, fecha_hora_regreso, cupos_asignados) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevaProgramacionTransporte.getIdTransporte(),
                    nuevaProgramacionTransporte.getIdPaquete(),
                    nuevaProgramacionTransporte.getFechaHoraSalida(),
                    nuevaProgramacionTransporte.getPuntoEncuentro(),
                    nuevaProgramacionTransporte.getFechaHoraRegreso(),
                    nuevaProgramacionTransporte.getCuposAsignados()
                ]
            );

            return {
                success: true,
                message: 'ProgramacionTransporte creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear ProgramacionTransporte:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'programaciones_transporte' como un array de objetos JSON.
     */
    async obtenerProgramacionesTransporte() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM programaciones_transporte');
            return rows.map(row => new ProgramacionesTransporte(
                row.id_programacion,
                row.id_transporte,
                row.id_paquete,
                row.fecha_hora_salida,
                row.punto_encuentro,
                row.fecha_hora_regreso,
                row.cupos_asignados,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener ProgramacionesTransporte:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'programaciones_transporte' por su id.
     */
    async obtenerProgramacionTransportePorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM programaciones_transporte WHERE id_programacion = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new ProgramacionesTransporte(
                row.id_programacion,
                row.id_transporte,
                row.id_paquete,
                row.fecha_hora_salida,
                row.punto_encuentro,
                row.fecha_hora_regreso,
                row.cupos_asignados,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener ProgramacionTransporte por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'programaciones_transporte' y retorna el objeto actualizado como JSON.
     */
    async actualizarProgramacionTransporte(id, data) {
        try {
            const registroActualizado = new ProgramacionesTransporte(
                id,
                data.idTransporte,
                data.idPaquete,
                data.fechaHoraSalida,
                data.puntoEncuentro,
                data.fechaHoraRegreso,
                data.cuposAsignados ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE programaciones_transporte SET id_transporte = ?, id_paquete = ?, fecha_hora_salida = ?, punto_encuentro = ?, fecha_hora_regreso = ?, cupos_asignados = ? WHERE id_programacion = ?',
                [
                    registroActualizado.getIdTransporte(),
                    registroActualizado.getIdPaquete(),
                    registroActualizado.getFechaHoraSalida(),
                    registroActualizado.getPuntoEncuentro(),
                    registroActualizado.getFechaHoraRegreso(),
                    registroActualizado.getCuposAsignados(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar ProgramacionTransporte:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'programaciones_transporte' y retorna true si la eliminación fue exitosa.
     */
    async eliminarProgramacionTransporte(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM programaciones_transporte WHERE id_programacion = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar ProgramacionTransporte:', error);
            throw error;
        }
    }
}

module.exports = ProgramacionesTransporteServices;
