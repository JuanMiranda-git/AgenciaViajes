const Transportes = require('../models/Transportes');
const Database = require('../config/database');

class TransportesServices {
    constructor() {
        this.transportes = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'transportes'.
     */
    async crearTransporte(data) {
        try {
            const nuevoTransporte = new Transportes(
                data.id ?? null,
                data.idProveedor,
                data.tipoVehiculo,
                data.placaOCodigo,
                data.capacidad,
                data.disponibilidad ?? 'disponible',
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO transportes (id_proveedor, tipo_vehiculo, placa_o_codigo, capacidad, disponibilidad, estado) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevoTransporte.getIdProveedor(),
                    nuevoTransporte.getTipoVehiculo(),
                    nuevoTransporte.getPlacaOCodigo(),
                    nuevoTransporte.getCapacidad(),
                    nuevoTransporte.getDisponibilidad(),
                    nuevoTransporte.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Transporte creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Transporte:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'transportes' como un array de objetos JSON.
     */
    async obtenerTransportes() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM transportes');
            return rows.map(row => new Transportes(
                row.id_transporte,
                row.id_proveedor,
                row.tipo_vehiculo,
                row.placa_o_codigo,
                row.capacidad,
                row.disponibilidad,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Transportes:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'transportes' por su id.
     */
    async obtenerTransportePorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM transportes WHERE id_transporte = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Transportes(
                row.id_transporte,
                row.id_proveedor,
                row.tipo_vehiculo,
                row.placa_o_codigo,
                row.capacidad,
                row.disponibilidad,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Transporte por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'transportes' y retorna el objeto actualizado como JSON.
     */
    async actualizarTransporte(id, data) {
        try {
            const registroActualizado = new Transportes(
                id,
                data.idProveedor,
                data.tipoVehiculo,
                data.placaOCodigo,
                data.capacidad,
                data.disponibilidad ?? 'disponible',
                data.estado ?? 'activo',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE transportes SET id_proveedor = ?, tipo_vehiculo = ?, placa_o_codigo = ?, capacidad = ?, disponibilidad = ?, estado = ? WHERE id_transporte = ?',
                [
                    registroActualizado.getIdProveedor(),
                    registroActualizado.getTipoVehiculo(),
                    registroActualizado.getPlacaOCodigo(),
                    registroActualizado.getCapacidad(),
                    registroActualizado.getDisponibilidad(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Transporte:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'transportes' y retorna true si la eliminación fue exitosa.
     */
    async eliminarTransporte(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM transportes WHERE id_transporte = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Transporte:', error);
            throw error;
        }
    }
}

module.exports = TransportesServices;
