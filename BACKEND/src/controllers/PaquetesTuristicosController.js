// ==========================================================
// controllers/PaquetesTuristicosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const PaquetesTuristicosServices = require('../services/PaquetesTuristicosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const paquetesTuristicosService = new PaquetesTuristicosServices();

const crearPaqueteTuristico = async (req, res) => {
    try {
        const nuevoPaqueteTuristico = await paquetesTuristicosService.crearPaqueteTuristico(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'PaqueteTuristico creado exitosamente.',
            data: nuevoPaqueteTuristico,
        });
    } catch (error) {
        res.status(error.estadoHttp || CODIGOS_HTTP.ERROR_INTERNO).json({
            success: false,
            message: error.message,
            data: null,
        });
    }
}

const obtenerPaquetesTuristicos = async (req, res) => {
    try {
        const paquetesTuristicos = await paquetesTuristicosService.obtenerPaquetesTuristicos();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PaquetesTuristicos obtenidos exitosamente.',
            data: paquetesTuristicos,
        });
    } catch (error) {
        res.status(error.estadoHttp || CODIGOS_HTTP.ERROR_INTERNO).json({
            success: false,
            message: error.message,
            data: null,
        });
    }
}

const obtenerPaqueteTuristicoPorId = async (req, res) => {
    try {
        const paqueteTuristico = await paquetesTuristicosService.obtenerPaqueteTuristicoPorId(req.params.id);
        if (!paqueteTuristico) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PaqueteTuristico no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PaqueteTuristico obtenido exitosamente.',
            data: paqueteTuristico,
        });
    } catch (error) {
        res.status(error.estadoHttp || CODIGOS_HTTP.ERROR_INTERNO).json({
            success: false,
            message: error.message,
            data: null,
        });
    }
}

const actualizarPaqueteTuristico = async (req, res) => {
    try {
        const paqueteTuristicoActualizado = await paquetesTuristicosService.actualizarPaqueteTuristico(req.params.id, req.body);
        if (!paqueteTuristicoActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PaqueteTuristico no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'PaqueteTuristico actualizado exitosamente.',
            data: paqueteTuristicoActualizado,
        });
    } catch (error) {
        res.status(error.estadoHttp || CODIGOS_HTTP.ERROR_INTERNO).json({
            success: false,
            message: error.message,
            data: null,
        });
    }
}

const eliminarPaqueteTuristico = async (req, res) => {
    try {
        const paqueteTuristicoEliminado = await paquetesTuristicosService.eliminarPaqueteTuristico(req.params.id);
        if (!paqueteTuristicoEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'PaqueteTuristico no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'PaqueteTuristico eliminado exitosamente.',
            data: paqueteTuristicoEliminado,
        });
    } catch (error) {
        res.status(error.estadoHttp || CODIGOS_HTTP.ERROR_INTERNO).json({
            success: false,
            message: error.message,
            data: null,
        });
    }
}

module.exports = {
    crearPaqueteTuristico,
    obtenerPaquetesTuristicos,
    obtenerPaqueteTuristicoPorId,
    actualizarPaqueteTuristico,
    eliminarPaqueteTuristico
}
