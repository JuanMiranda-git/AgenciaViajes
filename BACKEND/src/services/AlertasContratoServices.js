const AlertasContrato = require('../models/AlertasContrato');
const Database = require('../config/database');

class AlertasContratoServices {
    constructor() {
        this.alertasContrato = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'alertas_contrato'.
     */
    async crearAlertaContrato(data) {
        try {
            const nuevaAlertaContrato = new AlertasContrato(
                data.id ?? null,
                data.idContrato,
                data.tipo,
                data.mensaje,
                data.fechaAlerta ?? new Date(),
                data.enviada ?? 0,
                data.leida ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO alertas_contrato (id_contrato, tipo, mensaje, fecha_alerta, enviada, leida) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    nuevaAlertaContrato.getIdContrato(),
                    nuevaAlertaContrato.getTipo(),
                    nuevaAlertaContrato.getMensaje(),
                    nuevaAlertaContrato.getFechaAlerta(),
                    nuevaAlertaContrato.getEnviada(),
                    nuevaAlertaContrato.getLeida()
                ]
            );

            return {
                success: true,
                message: 'AlertaContrato creada correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear AlertaContrato:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'alertas_contrato' como un array de objetos JSON.
     */
    async obtenerAlertasContrato() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM alertas_contrato');
            return rows.map(row => new AlertasContrato(
                row.id_alerta,
                row.id_contrato,
                row.tipo,
                row.mensaje,
                row.fecha_alerta,
                row.enviada,
                row.leida,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener AlertasContrato:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'alertas_contrato' por su id.
     */
    async obtenerAlertaContratoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM alertas_contrato WHERE id_alerta = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new AlertasContrato(
                row.id_alerta,
                row.id_contrato,
                row.tipo,
                row.mensaje,
                row.fecha_alerta,
                row.enviada,
                row.leida,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener AlertaContrato por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'alertas_contrato' y retorna el objeto actualizado como JSON.
     */
    async actualizarAlertaContrato(id, data) {
        try {
            const registroActualizado = new AlertasContrato(
                id,
                data.idContrato,
                data.tipo,
                data.mensaje,
                data.fechaAlerta ?? new Date(),
                data.enviada ?? 0,
                data.leida ?? 0,
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE alertas_contrato SET id_contrato = ?, tipo = ?, mensaje = ?, fecha_alerta = ?, enviada = ?, leida = ? WHERE id_alerta = ?',
                [
                    registroActualizado.getIdContrato(),
                    registroActualizado.getTipo(),
                    registroActualizado.getMensaje(),
                    registroActualizado.getFechaAlerta(),
                    registroActualizado.getEnviada(),
                    registroActualizado.getLeida(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar AlertaContrato:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'alertas_contrato' y retorna true si la eliminación fue exitosa.
     */
    async eliminarAlertaContrato(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM alertas_contrato WHERE id_alerta = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar AlertaContrato:', error);
            throw error;
        }
    }
}

module.exports = AlertasContratoServices;
