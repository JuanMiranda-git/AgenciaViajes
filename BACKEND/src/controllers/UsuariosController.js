// ==========================================================
// controllers/UsuariosController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const UsuariosServices = require('../services/UsuariosServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const usuariosService = new UsuariosServices();

const crearUsuario = async (req, res) => {
    try {
        const nuevoUsuario = await usuariosService.crearUsuario(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Usuario creado exitosamente.',
            data: nuevoUsuario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await usuariosService.obtenerUsuarios();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Usuarios obtenidos exitosamente.',
            data: usuarios,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerUsuarioPorId = async (req, res) => {
    try {
        const usuario = await usuariosService.obtenerUsuarioPorId(req.params.id);
        if (!usuario) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Usuario no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Usuario obtenido exitosamente.',
            data: usuario,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarUsuario = async (req, res) => {
    try {
        const usuarioActualizado = await usuariosService.actualizarUsuario(req.params.id, req.body);
        if (!usuarioActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Usuario no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Usuario actualizado exitosamente.',
            data: usuarioActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarUsuario = async (req, res) => {
    try {
        const usuarioEliminado = await usuariosService.eliminarUsuario(req.params.id);
        if (!usuarioEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Usuario no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Usuario eliminado exitosamente.',
            data: usuarioEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearUsuario,
    obtenerUsuarios,
    obtenerUsuarioPorId,
    actualizarUsuario,
    eliminarUsuario
}
