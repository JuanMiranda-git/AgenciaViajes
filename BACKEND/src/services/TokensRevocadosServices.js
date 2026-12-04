const TokensRevocados = require('../models/TokensRevocados');
const Database = require('../config/database');

class TokensRevocadosServices {
    constructor() {
        this.tokensRevocados = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'tokens_revocados'.
     */
    async crearTokenRevocado(data) {
        try {
            const nuevoTokenRevocado = new TokensRevocados(
                data.id ?? null,
                data.jti,
                data.idUsuario ?? null,
                data.expiraEn,
                data.createdAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO tokens_revocados (jti, id_usuario, expira_en) VALUES (?, ?, ?)',
                [
                    nuevoTokenRevocado.getJti(),
                    nuevoTokenRevocado.getIdUsuario(),
                    nuevoTokenRevocado.getExpiraEn()
                ]
            );

            return {
                success: true,
                message: 'TokenRevocado creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear TokenRevocado:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'tokens_revocados' como un array de objetos JSON.
     */
    async obtenerTokensRevocados() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM tokens_revocados');
            return rows.map(row => new TokensRevocados(
                row.id_token_revocado,
                row.jti,
                row.id_usuario,
                row.expira_en,
                row.created_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener TokensRevocados:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'tokens_revocados' por su id.
     */
    async obtenerTokenRevocadoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM tokens_revocados WHERE id_token_revocado = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new TokensRevocados(
                row.id_token_revocado,
                row.jti,
                row.id_usuario,
                row.expira_en,
                row.created_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener TokenRevocado por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'tokens_revocados' y retorna el objeto actualizado como JSON.
     */
    async actualizarTokenRevocado(id, data) {
        try {
            const registroActualizado = new TokensRevocados(
                id,
                data.jti,
                data.idUsuario ?? null,
                data.expiraEn,
                data.createdAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE tokens_revocados SET jti = ?, id_usuario = ?, expira_en = ? WHERE id_token_revocado = ?',
                [
                    registroActualizado.getJti(),
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getExpiraEn(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar TokenRevocado:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'tokens_revocados' y retorna true si la eliminación fue exitosa.
     */
    async eliminarTokenRevocado(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM tokens_revocados WHERE id_token_revocado = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar TokenRevocado:', error);
            throw error;
        }
    }
}

module.exports = TokensRevocadosServices;
