const ClienteCategorias = require('../models/ClienteCategorias');
const Database = require('../config/database');

class ClienteCategoriasServices {
    constructor() {
        this.clienteCategorias = [];
        this.database = new Database();
    }

    /**
     * Crea la relación entre un cliente y una categoría de interés.
     */
    async crearClienteCategoria(data) {
        try {
            const nuevaClienteCategoria = new ClienteCategorias(
                data.idCliente,
                data.idCategoria,
                data.createdAt ?? null
            );

            await this.database.ejecutarConsulta(
                'INSERT INTO cliente_categorias (id_cliente, id_categoria) VALUES (?, ?)',
                [
                    nuevaClienteCategoria.getIdCliente(),
                    nuevaClienteCategoria.getIdCategoria()
                ]
            );

            return {
                success: true,
                message: 'Relación cliente-categoría creada correctamente'
            };
        } catch (error) {
            console.error('Error al crear relación cliente-categoría:', error);
            throw error;
        }
    }

    /**
     * Obtiene todas las relaciones cliente-categoría como un array de objetos JSON.
     */
    async obtenerClienteCategorias() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM cliente_categorias');
            return rows.map(row => new ClienteCategorias(
                row.id_cliente,
                row.id_categoria,
                row.created_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener relaciones cliente-categoría:', error);
            throw error;
        }
    }

    /**
     * Obtiene una relación cliente-categoría por su clave compuesta.
     */
    async obtenerClienteCategoriaPorIds(idCliente, idCategoria) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM cliente_categorias WHERE id_cliente = ? AND id_categoria = ?',
                [idCliente, idCategoria]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new ClienteCategorias(
                row.id_cliente,
                row.id_categoria,
                row.created_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener relación cliente-categoría:', error);
            throw error;
        }
    }

    /**
     * Elimina una relación cliente-categoría por su clave compuesta.
     * No se define un método de actualización porque la tabla solo contiene
     * la clave compuesta y la fecha de creación.
     */
    async eliminarClienteCategoria(idCliente, idCategoria) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM cliente_categorias WHERE id_cliente = ? AND id_categoria = ?',
                [idCliente, idCategoria]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar relación cliente-categoría:', error);
            throw error;
        }
    }
}

module.exports = ClienteCategoriasServices;
