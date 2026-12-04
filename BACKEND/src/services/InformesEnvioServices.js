const InformesEnvio = require('../models/InformesEnvio');
const Database = require('../config/database');

class InformesEnvioServices {
    constructor() {
        this.informesEnvio = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'informes_envio'.
     */
    async crearInformeEnvio(data) {
        try {
            const nuevoInformeEnvio = new InformesEnvio(
                data.id ?? null,
                data.idInforme,
                data.correo,
                data.fechaEnvio ?? new Date(),
                data.estado,
                data.error ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO informes_envio (id_informe, correo, fecha_envio, estado, error) VALUES (?, ?, ?, ?, ?)',
                [
                    nuevoInformeEnvio.getIdInforme(),
                    nuevoInformeEnvio.getCorreo(),
                    nuevoInformeEnvio.getFechaEnvio(),
                    nuevoInformeEnvio.getEstado(),
                    nuevoInformeEnvio.getError()
                ]
            );

            return {
                success: true,
                message: 'InformeEnvio creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear InformeEnvio:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'informes_envio' como un array de objetos JSON.
     */
    async obtenerInformesEnvio() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM informes_envio');
            return rows.map(row => new InformesEnvio(
                row.id_envio_informe,
                row.id_informe,
                row.correo,
                row.fecha_envio,
                row.estado,
                row.error,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener InformesEnvio:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'informes_envio' por su id.
     */
    async obtenerInformeEnvioPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM informes_envio WHERE id_envio_informe = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new InformesEnvio(
                row.id_envio_informe,
                row.id_informe,
                row.correo,
                row.fecha_envio,
                row.estado,
                row.error,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener InformeEnvio por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'informes_envio' y retorna el objeto actualizado como JSON.
     */
    async actualizarInformeEnvio(id, data) {
        try {
            const registroActualizado = new InformesEnvio(
                id,
                data.idInforme,
                data.correo,
                data.fechaEnvio ?? new Date(),
                data.estado,
                data.error ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE informes_envio SET id_informe = ?, correo = ?, fecha_envio = ?, estado = ?, error = ? WHERE id_envio_informe = ?',
                [
                    registroActualizado.getIdInforme(),
                    registroActualizado.getCorreo(),
                    registroActualizado.getFechaEnvio(),
                    registroActualizado.getEstado(),
                    registroActualizado.getError(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar InformeEnvio:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'informes_envio' y retorna true si la eliminación fue exitosa.
     */
    async eliminarInformeEnvio(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM informes_envio WHERE id_envio_informe = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar InformeEnvio:', error);
            throw error;
        }
    }
}

module.exports = InformesEnvioServices;
