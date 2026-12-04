const TokensRecuperacion = require('../models/TokensRecuperacion');
const Database = require('../config/database');

class TokensRecuperacionServices {
    constructor() {
        this.tokensRecuperacion = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'tokens_recuperacion'.
     */
    async crearTokenRecuperacion(data) {
        try {
            const nuevoTokenRecuperacion = new TokensRecuperacion(
                data.id ?? null,
                data.idUsuario,
                data.tokenHash,
                data.expiraEn,
                data.usado ?? 0,
                data.createdAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO tokens_recuperacion (id_usuario, token_hash, expira_en, usado) VALUES (?, ?, ?, ?)',
                [
                    nuevoTokenRecuperacion.getIdUsuario(),
                    nuevoTokenRecuperacion.getTokenHash(),
                    nuevoTokenRecuperacion.getExpiraEn(),
                    nuevoTokenRecuperacion.getUsado()
                ]
            );

            return {
                success: true,
                message: 'TokenRecuperacion creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear TokenRecuperacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'tokens_recuperacion' como un array de objetos JSON.
     */
    async obtenerTokensRecuperacion() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM tokens_recuperacion');
            return rows.map(row => new TokensRecuperacion(
                row.id_token,
                row.id_usuario,
                row.token_hash,
                row.expira_en,
                row.usado,
                row.created_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener TokensRecuperacion:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'tokens_recuperacion' por su id.
     */
    async obtenerTokenRecuperacionPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM tokens_recuperacion WHERE id_token = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new TokensRecuperacion(
                row.id_token,
                row.id_usuario,
                row.token_hash,
                row.expira_en,
                row.usado,
                row.created_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener TokenRecuperacion por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'tokens_recuperacion' y retorna el objeto actualizado como JSON.
     */
    async actualizarTokenRecuperacion(id, data) {
        try {
            const registroActualizado = new TokensRecuperacion(
                id,
                data.idUsuario,
                data.tokenHash,
                data.expiraEn,
                data.usado ?? 0,
                data.createdAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE tokens_recuperacion SET id_usuario = ?, token_hash = ?, expira_en = ?, usado = ? WHERE id_token = ?',
                [
                    registroActualizado.getIdUsuario(),
                    registroActualizado.getTokenHash(),
                    registroActualizado.getExpiraEn(),
                    registroActualizado.getUsado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar TokenRecuperacion:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'tokens_recuperacion' y retorna true si la eliminación fue exitosa.
     */
    async eliminarTokenRecuperacion(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM tokens_recuperacion WHERE id_token = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar TokenRecuperacion:', error);
            throw error;
        }
    }
}

module.exports = TokensRecuperacionServices;
