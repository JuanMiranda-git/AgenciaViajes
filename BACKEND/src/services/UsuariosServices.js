const Usuarios = require('../models/Usuarios');
const Database = require('../config/database');

class UsuariosServices {
    constructor() {
        this.usuarios = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo usuario en la tabla 'usuarios'.
     */
    async crearUsuario(data) {
        try {
            const nuevoUsuario = new Usuarios(
                data.id ?? null,
                data.nombreCompleto,
                data.correo,
                data.contrasenaHash,
                data.idRol,
                data.estado ?? 'activo',
                data.observacion ?? null,
                data.ultimoAcceso ?? null,
                data.intentosFallidos ?? 0,
                data.bloqueadoHasta ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO usuarios (nombre_completo, correo, contrasena_hash, id_rol, estado, observacion, ultimo_acceso, intentos_fallidos, bloqueado_hasta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoUsuario.getNombreCompleto(),
                    nuevoUsuario.getCorreo(),
                    nuevoUsuario.getContrasenaHash(),
                    nuevoUsuario.getIdRol(),
                    nuevoUsuario.getEstado(),
                    nuevoUsuario.getObservacion(),
                    nuevoUsuario.getUltimoAcceso(),
                    nuevoUsuario.getIntentosFallidos(),
                    nuevoUsuario.getBloqueadoHasta()
                ]
            );

            return {
                success: true,
                message: 'Usuario creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Usuario:', error);
            throw error;
        }
    }

    /**
     * El metodo obtener usuarios extrae todos los usuarios de la base de datos
     * y los retorna como un array de objetos JSON.
     */
    async obtenerUsuarios() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM usuarios');
            return rows.map(row => new Usuarios(
                row.id_usuario,
                row.nombre_completo,
                row.correo,
                row.contrasena_hash,
                row.id_rol,
                row.estado,
                row.observacion,
                row.ultimo_acceso,
                row.intentos_fallidos,
                row.bloqueado_hasta,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Usuarios:', error);
            throw error;
        }
    }

    /**
     * El metodo obtener usuario por id extrae un usuario de la base de datos
     * por su id y lo retorna como un objeto JSON.
     */
    async obtenerUsuarioPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM usuarios WHERE id_usuario = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Usuarios(
                row.id_usuario,
                row.nombre_completo,
                row.correo,
                row.contrasena_hash,
                row.id_rol,
                row.estado,
                row.observacion,
                row.ultimo_acceso,
                row.intentos_fallidos,
                row.bloqueado_hasta,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener usuario por id:', error);
            throw error;
        }
    }

    /**
     * El metodo actualizar usuario construye el objeto Usuarios con los datos
     * recibidos, actualiza el registro en la base de datos y retorna el objeto
     * actualizado como un objeto JSON.
     */
    async actualizarUsuario(id, data) {
        try {
            const usuarioActualizado = new Usuarios(
                id,
                data.nombreCompleto,
                data.correo,
                data.contrasenaHash,
                data.idRol,
                data.estado ?? 'activo',
                data.observacion ?? null,
                data.ultimoAcceso ?? null,
                data.intentosFallidos ?? 0,
                data.bloqueadoHasta ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE usuarios SET nombre_completo = ?, correo = ?, contrasena_hash = ?, id_rol = ?, estado = ?, observacion = ?, ultimo_acceso = ?, intentos_fallidos = ?, bloqueado_hasta = ? WHERE id_usuario = ?',
                [
                    usuarioActualizado.getNombreCompleto(),
                    usuarioActualizado.getCorreo(),
                    usuarioActualizado.getContrasenaHash(),
                    usuarioActualizado.getIdRol(),
                    usuarioActualizado.getEstado(),
                    usuarioActualizado.getObservacion(),
                    usuarioActualizado.getUltimoAcceso(),
                    usuarioActualizado.getIntentosFallidos(),
                    usuarioActualizado.getBloqueadoHasta(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return usuarioActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar usuario:', error);
            throw error;
        }
    }

    /**
     * El metodo eliminar usuario elimina el registro de la base de datos
     * y retorna true si la eliminación fue exitosa.
     */
    async eliminarUsuario(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM usuarios WHERE id_usuario = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            throw error;
        }
    }
}

module.exports = UsuariosServices;
