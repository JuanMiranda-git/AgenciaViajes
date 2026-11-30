const Proveedores = require('../models/Proveedores');
const Database = require('../config/database');

class ProveedoresServices {
    constructor() {
        this.proveedores = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'proveedores'.
     */
    async crearProveedor(data) {
        try {
            const nuevoProveedor = new Proveedores(
                data.id ?? null,
                data.nombre,
                data.nit,
                data.tipo,
                data.rnt ?? null,
                data.contactoNombre ?? null,
                data.telefono,
                data.correo,
                data.direccion ?? null,
                data.ciudad ?? null,
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO proveedores (nombre, nit, tipo, rnt, contacto_nombre, telefono, correo, direccion, ciudad, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoProveedor.getNombre(),
                    nuevoProveedor.getNit(),
                    nuevoProveedor.getTipo(),
                    nuevoProveedor.getRnt(),
                    nuevoProveedor.getContactoNombre(),
                    nuevoProveedor.getTelefono(),
                    nuevoProveedor.getCorreo(),
                    nuevoProveedor.getDireccion(),
                    nuevoProveedor.getCiudad(),
                    nuevoProveedor.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Proveedor creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Proveedor:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'proveedores' como un array de objetos JSON.
     */
    async obtenerProveedores() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM proveedores');
            return rows.map(row => new Proveedores(
                row.id_proveedor,
                row.nombre,
                row.nit,
                row.tipo,
                row.rnt,
                row.contacto_nombre,
                row.telefono,
                row.correo,
                row.direccion,
                row.ciudad,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Proveedores:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'proveedores' por su id.
     */
    async obtenerProveedorPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM proveedores WHERE id_proveedor = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Proveedores(
                row.id_proveedor,
                row.nombre,
                row.nit,
                row.tipo,
                row.rnt,
                row.contacto_nombre,
                row.telefono,
                row.correo,
                row.direccion,
                row.ciudad,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Proveedor por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'proveedores' y retorna el objeto actualizado como JSON.
     */
    async actualizarProveedor(id, data) {
        try {
            const registroActualizado = new Proveedores(
                id,
                data.nombre,
                data.nit,
                data.tipo,
                data.rnt ?? null,
                data.contactoNombre ?? null,
                data.telefono,
                data.correo,
                data.direccion ?? null,
                data.ciudad ?? null,
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE proveedores SET nombre = ?, nit = ?, tipo = ?, rnt = ?, contacto_nombre = ?, telefono = ?, correo = ?, direccion = ?, ciudad = ?, estado = ? WHERE id_proveedor = ?',
                [
                    registroActualizado.getNombre(),
                    registroActualizado.getNit(),
                    registroActualizado.getTipo(),
                    registroActualizado.getRnt(),
                    registroActualizado.getContactoNombre(),
                    registroActualizado.getTelefono(),
                    registroActualizado.getCorreo(),
                    registroActualizado.getDireccion(),
                    registroActualizado.getCiudad(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Proveedor:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'proveedores' y retorna true si la eliminación fue exitosa.
     */
    async eliminarProveedor(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM proveedores WHERE id_proveedor = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Proveedor:', error);
            throw error;
        }
    }
}

module.exports = ProveedoresServices;
