// ==========================================================
// controllers/ProgramacionesTransporteController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ProgramacionesTransporteServices = require('../services/ProgramacionesTransporteServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const programacionesTransporteService = new ProgramacionesTransporteServices();

const crearProgramacionTransporte = async (req, res) => {
    try {
        const nuevaProgramacionTransporte = await programacionesTransporteService.crearProgramacionTransporte(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ProgramacionTransporte creada exitosamente.',
            data: nuevaProgramacionTransporte,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerProgramacionesTransporte = async (req, res) => {
    try {
        const programacionesTransporte = await programacionesTransporteService.obtenerProgramacionesTransporte();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ProgramacionesTransporte obtenidas exitosamente.',
            data: programacionesTransporte,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerProgramacionTransportePorId = async (req, res) => {
    try {
        const programacionTransporte = await programacionesTransporteService.obtenerProgramacionTransportePorId(req.params.id);
        if (!programacionTransporte) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ProgramacionTransporte no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ProgramacionTransporte obtenida exitosamente.',
            data: programacionTransporte,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarProgramacionTransporte = async (req, res) => {
    try {
        const programacionTransporteActualizada = await programacionesTransporteService.actualizarProgramacionTransporte(req.params.id, req.body);
        if (!programacionTransporteActualizada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ProgramacionTransporte no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ProgramacionTransporte actualizada exitosamente.',
            data: programacionTransporteActualizada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarProgramacionTransporte = async (req, res) => {
    try {
        const programacionTransporteEliminada = await programacionesTransporteService.eliminarProgramacionTransporte(req.params.id);
        if (!programacionTransporteEliminada) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ProgramacionTransporte no encontrada.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ProgramacionTransporte eliminada exitosamente.',
            data: programacionTransporteEliminada,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearProgramacionTransporte,
    obtenerProgramacionesTransporte,
    obtenerProgramacionTransportePorId,
    actualizarProgramacionTransporte,
    eliminarProgramacionTransporte
}
