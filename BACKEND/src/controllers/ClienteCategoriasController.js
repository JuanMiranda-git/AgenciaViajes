// ==========================================================
// controllers/ClienteCategoriasController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ClienteCategoriasServices = require('../services/ClienteCategoriasServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const clienteCategoriasService = new ClienteCategoriasServices();

const crearClienteCategoria = async (req, res) => {
    try {
        const nuevaRelacion = await clienteCategoriasService.crearClienteCategoria(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Relación cliente-categoría creada exitosamente.',
            data: nuevaRelacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerClienteCategorias = async (req, res) => {
    try {
        const relaciones = await clienteCategoriasService.obtenerClienteCategorias();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Relaciones cliente-categoría obtenidas exitosamente.',
            data: relaciones,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerClienteCategoriaPorIds = async (req, res) => {
    try {
        const { idCliente, idCategoria } = req.params;
        const relacion = await clienteCategoriasService.obtenerClienteCategoriaPorIds(idCliente, idCategoria);
        if (!relacion) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Relación cliente-categoría no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Relación cliente-categoría obtenida exitosamente.',
            data: relacion,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarClienteCategoria = async (req, res) => {
    try {
        const { idCliente, idCategoria } = req.params;
        const relacionEliminada = await clienteCategoriasService.eliminarClienteCategoria(idCliente, idCategoria);
        if (!relacionEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Relación cliente-categoría no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Relación cliente-categoría eliminada exitosamente.',
            data: relacionEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearClienteCategoria,
    obtenerClienteCategorias,
    obtenerClienteCategoriaPorIds,
    eliminarClienteCategoria
}
