// ==========================================================
// controllers/ProveedoresController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ProveedoresServices = require('../services/ProveedoresServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const proveedoresService = new ProveedoresServices();

const crearProveedor = async (req, res) => {
    try {
        const nuevoProveedor = await proveedoresService.crearProveedor(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Proveedor creado exitosamente.',
            data: nuevoProveedor,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerProveedores = async (req, res) => {
    try {
        const proveedores = await proveedoresService.obtenerProveedores();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Proveedores obtenidos exitosamente.',
            data: proveedores,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerProveedorPorId = async (req, res) => {
    try {
        const proveedor = await proveedoresService.obtenerProveedorPorId(req.params.id);
        if (!proveedor) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Proveedor no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Proveedor obtenido exitosamente.',
            data: proveedor,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarProveedor = async (req, res) => {
    try {
        const proveedorActualizado = await proveedoresService.actualizarProveedor(req.params.id, req.body);
        if (!proveedorActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Proveedor no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Proveedor actualizado exitosamente.',
            data: proveedorActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarProveedor = async (req, res) => {
    try {
        const proveedorEliminado = await proveedoresService.eliminarProveedor(req.params.id);
        if (!proveedorEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Proveedor no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Proveedor eliminado exitosamente.',
            data: proveedorEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearProveedor,
    obtenerProveedores,
    obtenerProveedorPorId,
    actualizarProveedor,
    eliminarProveedor
}
