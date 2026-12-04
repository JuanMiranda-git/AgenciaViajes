// ==========================================================
// controllers/InformesDesempenoController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const InformesDesempenoServices = require('../services/InformesDesempenoServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const informesDesempenoService = new InformesDesempenoServices();

const crearInformeDesempeno = async (req, res) => {
    try {
        const nuevoInformeDesempeno = await informesDesempenoService.crearInformeDesempeno(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'InformeDesempeno creado exitosamente.',
            data: nuevoInformeDesempeno,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerInformesDesempeno = async (req, res) => {
    try {
        const informesDesempeno = await informesDesempenoService.obtenerInformesDesempeno();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'InformesDesempeno obtenidos exitosamente.',
            data: informesDesempeno,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerInformeDesempenoPorId = async (req, res) => {
    try {
        const informeDesempeno = await informesDesempenoService.obtenerInformeDesempenoPorId(req.params.id);
        if (!informeDesempeno) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'InformeDesempeno no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'InformeDesempeno obtenido exitosamente.',
            data: informeDesempeno,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarInformeDesempeno = async (req, res) => {
    try {
        const informeDesempenoActualizado = await informesDesempenoService.actualizarInformeDesempeno(req.params.id, req.body);
        if (!informeDesempenoActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'InformeDesempeno no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'InformeDesempeno actualizado exitosamente.',
            data: informeDesempenoActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarInformeDesempeno = async (req, res) => {
    try {
        const informeDesempenoEliminado = await informesDesempenoService.eliminarInformeDesempeno(req.params.id);
        if (!informeDesempenoEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'InformeDesempeno no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'InformeDesempeno eliminado exitosamente.',
            data: informeDesempenoEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearInformeDesempeno,
    obtenerInformesDesempeno,
    obtenerInformeDesempenoPorId,
    actualizarInformeDesempeno,
    eliminarInformeDesempeno
}
