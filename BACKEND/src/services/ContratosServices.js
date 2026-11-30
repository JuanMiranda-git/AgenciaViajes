const Contratos = require('../models/Contratos');
const Database = require('../config/database');

class ContratosServices {
    constructor() {
        this.contratos = [];
        this.database = new Database();
    }

    /**
     * Crea un nuevo registro en la tabla 'contratos'.
     */
    async crearContrato(data) {
        try {
            const nuevoContrato = new Contratos(
                data.id ?? null,
                data.codigo,
                data.idProveedor,
                data.fechaInicio,
                data.fechaFin,
                data.condiciones,
                data.valorPactado ?? null,
                data.documentoUrl ?? null,
                data.estado ?? 'en_ejecucion',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO contratos (codigo, id_proveedor, fecha_inicio, fecha_fin, condiciones, valor_pactado, documento_url, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoContrato.getCodigo(),
                    nuevoContrato.getIdProveedor(),
                    nuevoContrato.getFechaInicio(),
                    nuevoContrato.getFechaFin(),
                    nuevoContrato.getCondiciones(),
                    nuevoContrato.getValorPactado(),
                    nuevoContrato.getDocumentoUrl(),
                    nuevoContrato.getEstado()
                ]
            );

            return {
                success: true,
                message: 'Contrato creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            console.error('Error al crear Contrato:', error);
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'contratos' como un array de objetos JSON.
     */
    async obtenerContratos() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM contratos');
            return rows.map(row => new Contratos(
                row.id_contrato,
                row.codigo,
                row.id_proveedor,
                row.fecha_inicio,
                row.fecha_fin,
                row.condiciones,
                row.valor_pactado,
                row.documento_url,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener Contratos:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'contratos' por su id.
     */
    async obtenerContratoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM contratos WHERE id_contrato = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new Contratos(
                row.id_contrato,
                row.codigo,
                row.id_proveedor,
                row.fecha_inicio,
                row.fecha_fin,
                row.condiciones,
                row.valor_pactado,
                row.documento_url,
                row.estado,
                row.created_at,
                row.updated_at
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener Contrato por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'contratos' y retorna el objeto actualizado como JSON.
     */
    async actualizarContrato(id, data) {
        try {
            const registroActualizado = new Contratos(
                id,
                data.codigo,
                data.idProveedor,
                data.fechaInicio,
                data.fechaFin,
                data.condiciones,
                data.valorPactado ?? null,
                data.documentoUrl ?? null,
                data.estado ?? 'en_ejecucion',
                data.createdAt ?? null,
                data.updatedAt ?? null
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE contratos SET codigo = ?, id_proveedor = ?, fecha_inicio = ?, fecha_fin = ?, condiciones = ?, valor_pactado = ?, documento_url = ?, estado = ? WHERE id_contrato = ?',
                [
                    registroActualizado.getCodigo(),
                    registroActualizado.getIdProveedor(),
                    registroActualizado.getFechaInicio(),
                    registroActualizado.getFechaFin(),
                    registroActualizado.getCondiciones(),
                    registroActualizado.getValorPactado(),
                    registroActualizado.getDocumentoUrl(),
                    registroActualizado.getEstado(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            console.error('Error al actualizar Contrato:', error);
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'contratos' y retorna true si la eliminación fue exitosa.
     */
    async eliminarContrato(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM contratos WHERE id_contrato = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar Contrato:', error);
            throw error;
        }
    }
}

module.exports = ContratosServices;
