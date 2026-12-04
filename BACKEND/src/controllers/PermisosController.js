// ==========================================================
// controllers/PermisosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const PermisosServices = require('../services/PermisosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const permisosService = new PermisosServices();

const crearPermiso = async (req, res) => {
    try {
        const nuevoPermiso = await permisosService.crearPermiso(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Permiso creado exitosamente.',
            data: nuevoPermiso,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPermisos = async (req, res) => {
    try {
        const permisos = await permisosService.obtenerPermisos();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Permisos obtenidos exitosamente.',
            data: permisos,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerPermisoPorId = async (req, res) => {
    try {
        const permiso = await permisosService.obtenerPermisoPorId(req.params.id);
        if (!permiso) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Permiso no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Permiso obtenido exitosamente.',
            data: permiso,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarPermiso = async (req, res) => {
    try {
        const permisoActualizado = await permisosService.actualizarPermiso(req.params.id, req.body);
        if (!permisoActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Permiso no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Permiso actualizado exitosamente.',
            data: permisoActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarPermiso = async (req, res) => {
    try {
        const permisoEliminado = await permisosService.eliminarPermiso(req.params.id);
        if (!permisoEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Permiso no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Permiso eliminado exitosamente.',
            data: permisoEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearPermiso,
    obtenerPermisos,
    obtenerPermisoPorId,
    actualizarPermiso,
    eliminarPermiso
}
