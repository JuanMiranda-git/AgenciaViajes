const Permisos = require('../models/Permisos');
const Database = require('../config/database');

class PermisosServices {
    constructor() {
        this.permisos = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'permisos'.
     */
    async crearPermiso(data) {
        try {
            const nuevoPermiso = new Permisos(
                data.id ?? null,
                data.idRol,
                data.idModulo,
                data.puedeVer ?? 0,
                data.puedeCrear ?? 0,
                data.puedeEditar ?? 0,
                data.puedeCambiarEstado ?? 0,
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO permisos (id_rol, id_modulo, puede_ver, puede_crear, puede_editar, puede_cambiar_estado, estado) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoPermiso.getIdRol(),
                    nuevoPermiso.getIdModulo(),
                    nuevoPermiso.getPuedeVer(),
                    nuevoPermiso.getPuedeCrear(),
                    nuevoPermiso.getPuedeEditar(),
                    nuevoPermiso.getPuedeCambiarEstado(),
                    nuevoPermiso.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Permiso creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Permiso:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'permisos' como un array de objetos JSON.
     */
    async obtenerPermisos() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM permisos');
            return rows.map(row => new Permisos(
                row.id_permiso,
                row.id_rol,
                row.id_modulo,
                row.puede_ver,
                row.puede_crear,
                row.puede_editar,
                row.puede_cambiar_estado,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Permisos:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'permisos' por su id.
     */
    async obtenerPermisoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM permisos WHERE id_permiso = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Permisos(
                row.id_permiso,
                row.id_rol,
                row.id_modulo,
                row.puede_ver,
                row.puede_crear,
                row.puede_editar,
                row.puede_cambiar_estado,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Permiso por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'permisos' y retorna el objeto actualizado como JSON.
     */
    async actualizarPermiso(id, data) {
        try {
            const registroActualizado = new Permisos(
                id,
                data.idRol,
                data.idModulo,
                data.puedeVer ?? 0,
                data.puedeCrear ?? 0,
                data.puedeEditar ?? 0,
                data.puedeCambiarEstado ?? 0,
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE permisos SET id_rol = ?, id_modulo = ?, puede_ver = ?, puede_crear = ?, puede_editar = ?, puede_cambiar_estado = ?, estado = ? WHERE id_permiso = ?',
                [
                    registroActualizado.getIdRol(),
                    registroActualizado.getIdModulo(),
                    registroActualizado.getPuedeVer(),
                    registroActualizado.getPuedeCrear(),
                    registroActualizado.getPuedeEditar(),
                    registroActualizado.getPuedeCambiarEstado(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Permiso:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'permisos' y retorna true si la eliminación fue exitosa.
     */
    async eliminarPermiso(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM permisos WHERE id_permiso = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Permiso:', error);
            throw error;
        }
    }
}

module.exports = PermisosServices;
