const ServiciosProveedor = require('../models/ServiciosProveedor');
const Database = require('../config/database');

class ServiciosProveedorServices {
    constructor() {
        this.serviciosProveedor = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'servicios_proveedor'.
     */
    async crearServicioProveedor(data) {
        try {
            const nuevoServicioProveedor = new ServiciosProveedor(
                data.id ?? null,
                data.idProveedor,
                data.nombre,
                data.tipo,
                data.tarifa ?? 0,
                data.unidad ?? 'servicio',
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO servicios_proveedor (id_proveedor, nombre, tipo, tarifa, unidad, estado) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevoServicioProveedor.getIdProveedor(),
                    nuevoServicioProveedor.getNombre(),
                    nuevoServicioProveedor.getTipo(),
                    nuevoServicioProveedor.getTarifa(),
                    nuevoServicioProveedor.getUnidad(),
                    nuevoServicioProveedor.getEstado()
                ]
            );

            return {
                success: true,
                message: 'ServicioProveedor creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear ServicioProveedor:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'servicios_proveedor' como un array de objetos JSON.
     */
    async obtenerServiciosProveedor() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM servicios_proveedor');
            return rows.map(row => new ServiciosProveedor(
                row.id_servicio_proveedor,
                row.id_proveedor,
                row.nombre,
                row.tipo,
                row.tarifa,
                row.unidad,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener ServiciosProveedor:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'servicios_proveedor' por su id.
     */
    async obtenerServicioProveedorPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM servicios_proveedor WHERE id_servicio_proveedor = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new ServiciosProveedor(
                row.id_servicio_proveedor,
                row.id_proveedor,
                row.nombre,
                row.tipo,
                row.tarifa,
                row.unidad,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener ServicioProveedor por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'servicios_proveedor' y retorna el objeto actualizado como JSON.
     */
    async actualizarServicioProveedor(id, data) {
        try {
            const registroActualizado = new ServiciosProveedor(
                id,
                data.idProveedor,
                data.nombre,
                data.tipo,
                data.tarifa ?? 0,
                data.unidad ?? 'servicio',
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE servicios_proveedor SET id_proveedor = ?, nombre = ?, tipo = ?, tarifa = ?, unidad = ?, estado = ? WHERE id_servicio_proveedor = ?',
                [
                    registroActualizado.getIdProveedor(),
                    registroActualizado.getNombre(),
                    registroActualizado.getTipo(),
                    registroActualizado.getTarifa(),
                    registroActualizado.getUnidad(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar ServicioProveedor:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'servicios_proveedor' y retorna true si la eliminación fue exitosa.
     */
    async eliminarServicioProveedor(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM servicios_proveedor WHERE id_servicio_proveedor = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar ServicioProveedor:', error);
            throw error;
        }
    }
}

module.exports = ServiciosProveedorServices;
