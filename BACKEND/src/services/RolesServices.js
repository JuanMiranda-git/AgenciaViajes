const Roles = require('../models/Roles');
const Database = require('../config/database');

class RolesServices {
    constructor() {
        this.roles = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'roles'.
     */
    async crearRol(data) {
        try {
            const nuevoRol = new Roles(
                data.id ?? null,
                data.nombre,
                data.descripcion ?? null,
                data.estado ?? 'activo'
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO roles (nombre, descripcion, estado) VALUES (?, ?, ?)',
                [
                    nuevoRol.getNombre(),
                    nuevoRol.getDescripcion(),
                    nuevoRol.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Rol creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Rol:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'roles' como un array de objetos JSON.
     */
    async obtenerRoles() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM roles');
            return rows.map(row => new Roles(
                row.id_rol,
                row.nombre,
                row.descripcion,
                row.estado
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Roles:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'roles' por su id.
     */
    async obtenerRolPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM roles WHERE id_rol = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Roles(
                row.id_rol,
                row.nombre,
                row.descripcion,
                row.estado
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Rol por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'roles' y retorna el objeto actualizado como JSON.
     */
    async actualizarRol(id, data) {
        try {
            const registroActualizado = new Roles(
                id,
                data.nombre,
                data.descripcion ?? null,
                data.estado ?? 'activo'
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE roles SET nombre = ?, descripcion = ?, estado = ? WHERE id_rol = ?',
                [
                    registroActualizado.getNombre(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Rol:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'roles' y retorna true si la eliminación fue exitosa.
     */
    async eliminarRol(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM roles WHERE id_rol = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Rol:', error);
            throw error;
        }
    }
}

module.exports = RolesServices;
