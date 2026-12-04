// ==========================================================
// controllers/ServiciosPaqueteController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ServiciosPaqueteServices = require('../services/ServiciosPaqueteServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const serviciosPaqueteService = new ServiciosPaqueteServices();

const crearServicioPaquete = async (req, res) => {
    try {
        const nuevoServicioPaquete = await serviciosPaqueteService.crearServicioPaquete(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ServicioPaquete creado exitosamente.',
            data: nuevoServicioPaquete,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerServiciosPaquete = async (req, res) => {
    try {
        const serviciosPaquete = await serviciosPaqueteService.obtenerServiciosPaquete();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ServiciosPaquete obtenidos exitosamente.',
            data: serviciosPaquete,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerServicioPaquetePorId = async (req, res) => {
    try {
        const servicioPaquete = await serviciosPaqueteService.obtenerServicioPaquetePorId(req.params.id);
        if (!servicioPaquete) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ServicioPaquete no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ServicioPaquete obtenido exitosamente.',
            data: servicioPaquete,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarServicioPaquete = async (req, res) => {
    try {
        const servicioPaqueteActualizado = await serviciosPaqueteService.actualizarServicioPaquete(req.params.id, req.body);
        if (!servicioPaqueteActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ServicioPaquete no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ServicioPaquete actualizado exitosamente.',
            data: servicioPaqueteActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarServicioPaquete = async (req, res) => {
    try {
        const servicioPaqueteEliminado = await serviciosPaqueteService.eliminarServicioPaquete(req.params.id);
        if (!servicioPaqueteEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ServicioPaquete no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ServicioPaquete eliminado exitosamente.',
            data: servicioPaqueteEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearServicioPaquete,
    obtenerServiciosPaquete,
    obtenerServicioPaquetePorId,
    actualizarServicioPaquete,
    eliminarServicioPaquete
}
