// ==========================================================
// controllers/InformesEnvioController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const InformesEnvioServices = require('../services/InformesEnvioServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const informesEnvioService = new InformesEnvioServices();

const crearInformeEnvio = async (req, res) => {
    try {
        const nuevoInformeEnvio = await informesEnvioService.crearInformeEnvio(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'InformeEnvio creado exitosamente.',
            data: nuevoInformeEnvio,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerInformesEnvio = async (req, res) => {
    try {
        const informesEnvio = await informesEnvioService.obtenerInformesEnvio();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'InformesEnvio obtenidos exitosamente.',
            data: informesEnvio,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerInformeEnvioPorId = async (req, res) => {
    try {
        const informeEnvio = await informesEnvioService.obtenerInformeEnvioPorId(req.params.id);
        if (!informeEnvio) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'InformeEnvio no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'InformeEnvio obtenido exitosamente.',
            data: informeEnvio,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarInformeEnvio = async (req, res) => {
    try {
        const informeEnvioActualizado = await informesEnvioService.actualizarInformeEnvio(req.params.id, req.body);
        if (!informeEnvioActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'InformeEnvio no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'InformeEnvio actualizado exitosamente.',
            data: informeEnvioActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarInformeEnvio = async (req, res) => {
    try {
        const informeEnvioEliminado = await informesEnvioService.eliminarInformeEnvio(req.params.id);
        if (!informeEnvioEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'InformeEnvio no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'InformeEnvio eliminado exitosamente.',
            data: informeEnvioEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearInformeEnvio,
    obtenerInformesEnvio,
    obtenerInformeEnvioPorId,
    actualizarInformeEnvio,
    eliminarInformeEnvio
}
