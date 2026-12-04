const Interacciones = require('../models/Interacciones');
const Database = require('../config/database');

class InteraccionesServices {
    constructor() {
        this.interacciones = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'interacciones'.
     */
    async crearInteraccion(data) {
        try {
            const nuevaInteraccion = new Interacciones(
                data.id ?? null,
                data.idCliente,
                data.idUsuario ?? null,
                data.tipo,
                data.descripcion,
                data.resultado ?? null,
                data.fechaHora ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO interacciones (id_cliente, id_usuario, tipo, descripcion, resultado, fecha_hora) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevaInteraccion.getIdCliente(),
                    nuevaInteraccion.getIdUsuario(),
                    nuevaInteraccion.getTipo(),
                    nuevaInteraccion.getDescripcion(),
                    nuevaInteraccion.getResultado(),
                    nuevaInteraccion.getFechaHora()
                ]
            );

            return {
                success: true,
                message: 'Interaccion creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Interaccion:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'interacciones' como un array de objetos JSON.
     */
    async obtenerInteracciones() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM interacciones');
            return rows.map(row => new Interacciones(
                row.id_interaccion,
                row.id_cliente,
                row.id_usuario,
                row.tipo,
                row.descripcion,
                row.resultado,
                row.fecha_hora,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Interacciones:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'interacciones' por su id.
     */
    async obtenerInteraccionPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM interacciones WHERE id_interaccion = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Interacciones(
                row.id_interaccion,
                row.id_cliente,
                row.id_usuario,
                row.tipo,
                row.descripcion,
                row.resultado,
                row.fecha_hora,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Interaccion por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'interacciones' y retorna el objeto actualizado como JSON.
     */
    async actualizarInteraccion(id, data) {
        try {
            const registroActualizado = new Interacciones(
                id,
                data.idCliente,
                data.idUsuario ?? null,
                data.tipo,
                data.descripcion,
                data.resultado ?? null,
                data.fechaHora ?? new Date(),
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE interacciones SET id_cliente = ?, id_usuario = ?, tipo = ?, descripcion = ?, resultado = ?, fecha_hora = ? WHERE id_interaccion = ?',
                [
                    registroActualizado.getIdCliente(),
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getTipo(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getResultado(),
                    registroActualizado.getFechaHora(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Interaccion:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'interacciones' y retorna true si la eliminación fue exitosa.
     */
    async eliminarInteraccion(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM interacciones WHERE id_interaccion = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Interaccion:', error);
            throw error;
        }
    }
}

module.exports = InteraccionesServices;
