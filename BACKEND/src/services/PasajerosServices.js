const Pasajeros = require('../models/Pasajeros');
const Database = require('../config/database');

class PasajerosServices {
    constructor() {
        this.pasajeros = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'pasajeros'.
     */
    async crearPasajero(data) {
        try {
            const nuevoPasajero = new Pasajeros(
                data.id ?? null,
                data.idReserva,
                data.nombreCompleto,
                data.tipoDocumento,
                data.numeroDocumento,
                data.fechaNacimiento ?? null,
                data.telefono ?? null,
                data.esPrincipal ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO pasajeros (id_reserva, nombre_completo, tipo_documento, numero_documento, fecha_nacimiento, telefono, es_principal) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoPasajero.getIdReserva(),
                    nuevoPasajero.getNombreCompleto(),
                    nuevoPasajero.getTipoDocumento(),
                    nuevoPasajero.getNumeroDocumento(),
                    nuevoPasajero.getFechaNacimiento(),
                    nuevoPasajero.getTelefono(),
                    nuevoPasajero.getEsPrincipal()
                ]
            );

            return {
                success: true,
                message: 'Pasajero creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Pasajero:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'pasajeros' como un array de objetos JSON.
     */
    async obtenerPasajeros() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM pasajeros');
            return rows.map(row => new Pasajeros(
                row.id_pasajero,
                row.id_reserva,
                row.nombre_completo,
                row.tipo_documento,
                row.numero_documento,
                row.fecha_nacimiento,
                row.telefono,
                row.es_principal,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Pasajeros:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'pasajeros' por su id.
     */
    async obtenerPasajeroPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM pasajeros WHERE id_pasajero = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Pasajeros(
                row.id_pasajero,
                row.id_reserva,
                row.nombre_completo,
                row.tipo_documento,
                row.numero_documento,
                row.fecha_nacimiento,
                row.telefono,
                row.es_principal,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Pasajero por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'pasajeros' y retorna el objeto actualizado como JSON.
     */
    async actualizarPasajero(id, data) {
        try {
            const registroActualizado = new Pasajeros(
                id,
                data.idReserva,
                data.nombreCompleto,
                data.tipoDocumento,
                data.numeroDocumento,
                data.fechaNacimiento ?? null,
                data.telefono ?? null,
                data.esPrincipal ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE pasajeros SET id_reserva = ?, nombre_completo = ?, tipo_documento = ?, numero_documento = ?, fecha_nacimiento = ?, telefono = ?, es_principal = ? WHERE id_pasajero = ?',
                [
                    registroActualizado.getIdReserva(),
                    registroActualizado.getNombreCompleto(),
                    registroActualizado.getTipoDocumento(),
                    registroActualizado.getNumeroDocumento(),
                    registroActualizado.getFechaNacimiento(),
                    registroActualizado.getTelefono(),
                    registroActualizado.getEsPrincipal(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Pasajero:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'pasajeros' y retorna true si la eliminación fue exitosa.
     */
    async eliminarPasajero(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM pasajeros WHERE id_pasajero = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Pasajero:', error);
            throw error;
        }
    }
}

module.exports = PasajerosServices;
