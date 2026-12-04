const Modulos = require('../models/Modulos');
const Database = require('../config/database');

class ModulosServices {
    constructor() {
        this.modulos = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'modulos'.
     */
    async crearModulo(data) {
        try {
            const nuevoModulo = new Modulos(
                data.id ?? null,
                data.nombre,
                data.ruta,
                data.estado ?? 'activo'
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO modulos (nombre, ruta, estado) VALUES (?, ?, ?)',
                [
                    nuevoModulo.getNombre(),
                    nuevoModulo.getRuta(),
                    nuevoModulo.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Modulo creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Modulo:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'modulos' como un array de objetos JSON.
     */
    async obtenerModulos() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM modulos');
            return rows.map(row => new Modulos(
                row.id_modulo,
                row.nombre,
                row.ruta,
                row.estado
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Modulos:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'modulos' por su id.
     */
    async obtenerModuloPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM modulos WHERE id_modulo = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Modulos(
                row.id_modulo,
                row.nombre,
                row.ruta,
                row.estado
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Modulo por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'modulos' y retorna el objeto actualizado como JSON.
     */
    async actualizarModulo(id, data) {
        try {
            const registroActualizado = new Modulos(
                id,
                data.nombre,
                data.ruta,
                data.estado ?? 'activo'
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE modulos SET nombre = ?, ruta = ?, estado = ? WHERE id_modulo = ?',
                [
                    registroActualizado.getNombre(),
                    registroActualizado.getRuta(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Modulo:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'modulos' y retorna true si la eliminación fue exitosa.
     */
    async eliminarModulo(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM modulos WHERE id_modulo = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Modulo:', error);
            throw error;
        }
    }
}

module.exports = ModulosServices;
