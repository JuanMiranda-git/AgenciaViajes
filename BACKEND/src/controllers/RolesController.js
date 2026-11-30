// ==========================================================
// controllers/RolesController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const RolesServices = require('../services/RolesServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const rolesService = new RolesServices();

const crearRol = async (req, res) => {
    try {
        const nuevoRol = await rolesService.crearRol(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Rol creado exitosamente.',
            data: nuevoRol,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerRoles = async (req, res) => {
    try {
        const roles = await rolesService.obtenerRoles();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Roles obtenidos exitosamente.',
            data: roles,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerRolPorId = async (req, res) => {
    try {
        const rol = await rolesService.obtenerRolPorId(req.params.id);
        if (!rol) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Rol no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Rol obtenido exitosamente.',
            data: rol,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarRol = async (req, res) => {
    try {
        const rolActualizado = await rolesService.actualizarRol(req.params.id, req.body);
        if (!rolActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Rol no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Rol actualizado exitosamente.',
            data: rolActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarRol = async (req, res) => {
    try {
        const rolEliminado = await rolesService.eliminarRol(req.params.id);
        if (!rolEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Rol no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Rol eliminado exitosamente.',
            data: rolEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearRol,
    obtenerRoles,
    obtenerRolPorId,
    actualizarRol,
    eliminarRol
}
