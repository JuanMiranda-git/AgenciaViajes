// ==========================================================
// controllers/CategoriasInteresController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const CategoriasInteresServices = require('../services/CategoriasInteresServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const categoriasInteresService = new CategoriasInteresServices();

const crearCategoriaInteres = async (req, res) => {
    try {
        const nuevaCategoriaInteres = await categoriasInteresService.crearCategoriaInteres(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'CategoriaInteres creada exitosamente.',
            data: nuevaCategoriaInteres,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerCategoriasInteres = async (req, res) => {
    try {
        const categoriasInteres = await categoriasInteresService.obtenerCategoriasInteres();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'CategoriasInteres obtenidas exitosamente.',
            data: categoriasInteres,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerCategoriaInteresPorId = async (req, res) => {
    try {
        const categoriaInteres = await categoriasInteresService.obtenerCategoriaInteresPorId(req.params.id);
        if (!categoriaInteres) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'CategoriaInteres no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'CategoriaInteres obtenida exitosamente.',
            data: categoriaInteres,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarCategoriaInteres = async (req, res) => {
    try {
        const categoriaInteresActualizada = await categoriasInteresService.actualizarCategoriaInteres(req.params.id, req.body);
        if (!categoriaInteresActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'CategoriaInteres no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'CategoriaInteres actualizada exitosamente.',
            data: categoriaInteresActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarCategoriaInteres = async (req, res) => {
    try {
        const categoriaInteresEliminada = await categoriasInteresService.eliminarCategoriaInteres(req.params.id);
        if (!categoriaInteresEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'CategoriaInteres no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'CategoriaInteres eliminada exitosamente.',
            data: categoriaInteresEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearCategoriaInteres,
    obtenerCategoriasInteres,
    obtenerCategoriaInteresPorId,
    actualizarCategoriaInteres,
    eliminarCategoriaInteres
}
