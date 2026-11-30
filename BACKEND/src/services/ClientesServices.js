const Clientes = require('../models/Clientes');
const Database = require('../config/database');

class ClientesServices {
    constructor() {
        this.clientes = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'clientes'.
     */
    async crearCliente(data) {
        try {
            const nuevoCliente = new Clientes(
                data.id ?? null,
                data.idUsuario ?? null,
                data.tipoDocumento,
                data.numeroDocumento,
                data.nombreCompleto,
                data.correo,
                data.celular ?? null,
                data.fechaNacimiento ?? null,
                data.ciudad ?? null,
                data.preferencias ?? null,
                data.aceptaTratamientoDatos ?? 0,
                data.fechaAceptacion ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO clientes (id_usuario, tipo_documento, numero_documento, nombre_completo, correo, celular, fecha_nacimiento, ciudad, preferencias, acepta_tratamiento_datos, fecha_aceptacion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoCliente.getIdUsuario(),
                    nuevoCliente.getTipoDocumento(),
                    nuevoCliente.getNumeroDocumento(),
                    nuevoCliente.getNombreCompleto(),
                    nuevoCliente.getCorreo(),
                    nuevoCliente.getCelular(),
                    nuevoCliente.getFechaNacimiento(),
                    nuevoCliente.getCiudad(),
                    nuevoCliente.getPreferencias(),
                    nuevoCliente.getAceptaTratamientoDatos(),
                    nuevoCliente.getFechaAceptacion()
                ]
            );

            return {
                success: true,
                message: 'Cliente creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Cliente:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'clientes' como un array de objetos JSON.
     */
    async obtenerClientes() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM clientes');
            return rows.map(row => new Clientes(
                row.id_cliente,
                row.id_usuario,
                row.tipo_documento,
                row.numero_documento,
                row.nombre_completo,
                row.correo,
                row.celular,
                row.fecha_nacimiento,
                row.ciudad,
                row.preferencias,
                row.acepta_tratamiento_datos,
                row.fecha_aceptacion,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Clientes:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'clientes' por su id.
     */
    async obtenerClientePorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM clientes WHERE id_cliente = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Clientes(
                row.id_cliente,
                row.id_usuario,
                row.tipo_documento,
                row.numero_documento,
                row.nombre_completo,
                row.correo,
                row.celular,
                row.fecha_nacimiento,
                row.ciudad,
                row.preferencias,
                row.acepta_tratamiento_datos,
                row.fecha_aceptacion,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Cliente por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'clientes' y retorna el objeto actualizado como JSON.
     */
    async actualizarCliente(id, data) {
        try {
            const registroActualizado = new Clientes(
                id,
                data.idUsuario ?? null,
                data.tipoDocumento,
                data.numeroDocumento,
                data.nombreCompleto,
                data.correo,
                data.celular ?? null,
                data.fechaNacimiento ?? null,
                data.ciudad ?? null,
                data.preferencias ?? null,
                data.aceptaTratamientoDatos ?? 0,
                data.fechaAceptacion ?? null,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE clientes SET id_usuario = ?, tipo_documento = ?, numero_documento = ?, nombre_completo = ?, correo = ?, celular = ?, fecha_nacimiento = ?, ciudad = ?, preferencias = ?, acepta_tratamiento_datos = ?, fecha_aceptacion = ? WHERE id_cliente = ?',
                [
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getTipoDocumento(),
                    registroActualizado.getNumeroDocumento(),
                    registroActualizado.getNombreCompleto(),
                    registroActualizado.getCorreo(),
                    registroActualizado.getCelular(),
                    registroActualizado.getFechaNacimiento(),
                    registroActualizado.getCiudad(),
                    registroActualizado.getPreferencias(),
                    registroActualizado.getAceptaTratamientoDatos(),
                    registroActualizado.getFechaAceptacion(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Cliente:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'clientes' y retorna true si la eliminación fue exitosa.
     */
    async eliminarCliente(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM clientes WHERE id_cliente = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Cliente:', error);
            throw error;
        }
    }
}

module.exports = ClientesServices;
