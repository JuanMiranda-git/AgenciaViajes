const Otrosies = require('../models/Otrosies');
const Database = require('../config/database');

class OtrosiesServices {
    constructor() {
        this.otrosies = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'otrosies'.
     */
    async crearOtrosi(data) {
        try {
            const nuevoOtrosi = new Otrosies(
                data.id ?? null,
                data.idContrato,
                data.numero,
                data.fecha,
                data.descripcion,
                data.nuevaFechaFin ?? null,
                data.documentoUrl ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO otrosies (id_contrato, numero, fecha, descripcion, nueva_fecha_fin, documento_url) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevoOtrosi.getIdContrato(),
                    nuevoOtrosi.getNumero(),
                    nuevoOtrosi.getFecha(),
                    nuevoOtrosi.getDescripcion(),
                    nuevoOtrosi.getNuevaFechaFin(),
                    nuevoOtrosi.getDocumentoUrl()
                ]
            );

            return {
                success: true,
                message: 'Otrosi creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Otrosi:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'otrosies' como un array de objetos JSON.
     */
    async obtenerOtrosies() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM otrosies');
            return rows.map(row => new Otrosies(
                row.id_otrosi,
                row.id_contrato,
                row.numero,
                row.fecha,
                row.descripcion,
                row.nueva_fecha_fin,
                row.documento_url,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Otrosies:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'otrosies' por su id.
     */
    async obtenerOtrosiPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM otrosies WHERE id_otrosi = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Otrosies(
                row.id_otrosi,
                row.id_contrato,
                row.numero,
                row.fecha,
                row.descripcion,
                row.nueva_fecha_fin,
                row.documento_url,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Otrosi por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'otrosies' y retorna el objeto actualizado como JSON.
     */
    async actualizarOtrosi(id, data) {
        try {
            const registroActualizado = new Otrosies(
                id,
                data.idContrato,
                data.numero,
                data.fecha,
                data.descripcion,
                data.nuevaFechaFin ?? null,
                data.documentoUrl ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE otrosies SET id_contrato = ?, numero = ?, fecha = ?, descripcion = ?, nueva_fecha_fin = ?, documento_url = ? WHERE id_otrosi = ?',
                [
                    registroActualizado.getIdContrato(),
                    registroActualizado.getNumero(),
                    registroActualizado.getFecha(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getNuevaFechaFin(),
                    registroActualizado.getDocumentoUrl(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Otrosi:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'otrosies' y retorna true si la eliminación fue exitosa.
     */
    async eliminarOtrosi(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM otrosies WHERE id_otrosi = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Otrosi:', error);
            throw error;
        }
    }
}

module.exports = OtrosiesServices;
