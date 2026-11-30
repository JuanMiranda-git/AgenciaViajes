const CategoriasInteres = require('../models/CategoriasInteres');
const Database = require('../config/database');

class CategoriasInteresServices {
    constructor() {
        this.categoriasInteres = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'categorias_interes'.
     */
    async crearCategoriaInteres(data) {
        try {
            const nuevaCategoriaInteres = new CategoriasInteres(
                data.id ?? null,
                data.nombre,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO categorias_interes (nombre) VALUES (?)',
                [
                    nuevaCategoriaInteres.getNombre()
                ]
            );

            return {
                success: true,
                message: 'CategoriaInteres creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear CategoriaInteres:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'categorias_interes' como un array de objetos JSON.
     */
    async obtenerCategoriasInteres() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM categorias_interes');
            return rows.map(row => new CategoriasInteres(
                row.id_categoria,
                row.nombre,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener CategoriasInteres:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'categorias_interes' por su id.
     */
    async obtenerCategoriaInteresPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM categorias_interes WHERE id_categoria = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new CategoriasInteres(
                row.id_categoria,
                row.nombre,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener CategoriaInteres por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'categorias_interes' y retorna el objeto actualizado como JSON.
     */
    async actualizarCategoriaInteres(id, data) {
        try {
            const registroActualizado = new CategoriasInteres(
                id,
                data.nombre,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE categorias_interes SET nombre = ? WHERE id_categoria = ?',
                [
                    registroActualizado.getNombre(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar CategoriaInteres:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'categorias_interes' y retorna true si la eliminación fue exitosa.
     */
    async eliminarCategoriaInteres(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM categorias_interes WHERE id_categoria = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar CategoriaInteres:', error);
            throw error;
        }
    }
}

module.exports = CategoriasInteresServices;
