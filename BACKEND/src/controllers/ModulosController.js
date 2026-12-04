// ==========================================================
// controllers/ModulosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ModulosServices = require('../services/ModulosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const modulosService = new ModulosServices();

const crearModulo = async (req, res) => {
    try {
        const nuevoModulo = await modulosService.crearModulo(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Modulo creado exitosamente.',
            data: nuevoModulo,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerModulos = async (req, res) => {
    try {
        const modulos = await modulosService.obtenerModulos();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Modulos obtenidos exitosamente.',
            data: modulos,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerModuloPorId = async (req, res) => {
    try {
        const modulo = await modulosService.obtenerModuloPorId(req.params.id);
        if (!modulo) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Modulo no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Modulo obtenido exitosamente.',
            data: modulo,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarModulo = async (req, res) => {
    try {
        const moduloActualizado = await modulosService.actualizarModulo(req.params.id, req.body);
        if (!moduloActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Modulo no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Modulo actualizado exitosamente.',
            data: moduloActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarModulo = async (req, res) => {
    try {
        const moduloEliminado = await modulosService.eliminarModulo(req.params.id);
        if (!moduloEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Modulo no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Modulo eliminado exitosamente.',
            data: moduloEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearModulo,
    obtenerModulos,
    obtenerModuloPorId,
    actualizarModulo,
    eliminarModulo
}
