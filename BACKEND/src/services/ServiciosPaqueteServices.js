const ServiciosPaquete = require('../models/ServiciosPaquete');
const Database = require('../config/database');

class ServiciosPaqueteServices {
    constructor() {
        this.serviciosPaquete = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'servicios_paquete'.
     */
    async crearServicioPaquete(data) {
        try {
            const nuevoServicioPaquete = new ServiciosPaquete(
                data.id ?? null,
                data.idPaquete,
                data.tipo,
                data.idServicioProveedor ?? null,
                data.descripcion ?? null,
                data.precioIncluido ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO servicios_paquete (id_paquete, tipo, id_servicio_proveedor, descripcion, precio_incluido) VALUES (?, ?, ?, ?, ?)',
                [
                    nuevoServicioPaquete.getIdPaquete(),
                    nuevoServicioPaquete.getTipo(),
                    nuevoServicioPaquete.getIdServicioProveedor(),
                    nuevoServicioPaquete.getDescripcion(),
                    nuevoServicioPaquete.getPrecioIncluido()
                ]
            );

            return {
                success: true,
                message: 'ServicioPaquete creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear ServicioPaquete:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'servicios_paquete' como un array de objetos JSON.
     */
    async obtenerServiciosPaquete() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM servicios_paquete');
            return rows.map(row => new ServiciosPaquete(
                row.id_servicio_paquete,
                row.id_paquete,
                row.tipo,
                row.id_servicio_proveedor,
                row.descripcion,
                row.precio_incluido,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener ServiciosPaquete:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'servicios_paquete' por su id.
     */
    async obtenerServicioPaquetePorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM servicios_paquete WHERE id_servicio_paquete = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new ServiciosPaquete(
                row.id_servicio_paquete,
                row.id_paquete,
                row.tipo,
                row.id_servicio_proveedor,
                row.descripcion,
                row.precio_incluido,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener ServicioPaquete por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'servicios_paquete' y retorna el objeto actualizado como JSON.
     */
    async actualizarServicioPaquete(id, data) {
        try {
            const registroActualizado = new ServiciosPaquete(
                id,
                data.idPaquete,
                data.tipo,
                data.idServicioProveedor ?? null,
                data.descripcion ?? null,
                data.precioIncluido ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE servicios_paquete SET id_paquete = ?, tipo = ?, id_servicio_proveedor = ?, descripcion = ?, precio_incluido = ? WHERE id_servicio_paquete = ?',
                [
                    registroActualizado.getIdPaquete(),
                    registroActualizado.getTipo(),
                    registroActualizado.getIdServicioProveedor(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getPrecioIncluido(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar ServicioPaquete:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'servicios_paquete' y retorna true si la eliminación fue exitosa.
     */
    async eliminarServicioPaquete(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM servicios_paquete WHERE id_servicio_paquete = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar ServicioPaquete:', error);
            throw error;
        }
    }
}

module.exports = ServiciosPaqueteServices;
