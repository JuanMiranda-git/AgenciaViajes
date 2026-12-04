const Bitacora = require('../models/Bitacora');
const Database = require('../config/database');

class BitacoraServices {
    constructor() {
        this.bitacoras = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'bitacora'.
     */
    async crearBitacora(data) {
        try {
            const nuevaBitacora = new Bitacora(
                data.id ?? null,
                data.idUsuario ?? null,
                data.tablaAfectada,
                data.idRegistro ?? null,
                data.accion,
                data.descripcion ?? null,
                data.fechaHora ?? new Date()
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO bitacora (id_usuario, tabla_afectada, id_registro, accion, descripcion, fecha_hora) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevaBitacora.getIdUsuario(),
                    nuevaBitacora.getTablaAfectada(),
                    nuevaBitacora.getIdRegistro(),
                    nuevaBitacora.getAccion(),
                    nuevaBitacora.getDescripcion(),
                    nuevaBitacora.getFechaHora()
                ]
            );

            return {
                success: true,
                message: 'Bitacora creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Bitacora:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'bitacora' como un array de objetos JSON.
     */
    async obtenerBitacoras() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM bitacora');
            return rows.map(row => new Bitacora(
                row.id_bitacora,
                row.id_usuario,
                row.tabla_afectada,
                row.id_registro,
                row.accion,
                row.descripcion,
                row.fecha_hora
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Bitacoras:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'bitacora' por su id.
     */
    async obtenerBitacoraPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM bitacora WHERE id_bitacora = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Bitacora(
                row.id_bitacora,
                row.id_usuario,
                row.tabla_afectada,
                row.id_registro,
                row.accion,
                row.descripcion,
                row.fecha_hora
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Bitacora por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'bitacora' y retorna el objeto actualizado como JSON.
     */
    async actualizarBitacora(id, data) {
        try {
            const registroActualizado = new Bitacora(
                id,
                data.idUsuario ?? null,
                data.tablaAfectada,
                data.idRegistro ?? null,
                data.accion,
                data.descripcion ?? null,
                data.fechaHora ?? new Date()
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE bitacora SET id_usuario = ?, tabla_afectada = ?, id_registro = ?, accion = ?, descripcion = ?, fecha_hora = ? WHERE id_bitacora = ?',
                [
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getTablaAfectada(),
                    registroActualizado.getIdRegistro(),
                    registroActualizado.getAccion(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getFechaHora(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Bitacora:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'bitacora' y retorna true si la eliminación fue exitosa.
     */
    async eliminarBitacora(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM bitacora WHERE id_bitacora = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Bitacora:', error);
            throw error;
        }
    }
}

module.exports = BitacoraServices;
