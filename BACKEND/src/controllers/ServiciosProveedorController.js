// ==========================================================
// controllers/ServiciosProveedorController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ServiciosProveedorServices = require('../services/ServiciosProveedorServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const serviciosProveedorService = new ServiciosProveedorServices();

const crearServicioProveedor = async (req, res) => {
    try {
        const nuevoServicioProveedor = await serviciosProveedorService.crearServicioProveedor(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ServicioProveedor creado exitosamente.',
            data: nuevoServicioProveedor,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerServiciosProveedor = async (req, res) => {
    try {
        const serviciosProveedor = await serviciosProveedorService.obtenerServiciosProveedor();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ServiciosProveedor obtenidos exitosamente.',
            data: serviciosProveedor,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerServicioProveedorPorId = async (req, res) => {
    try {
        const servicioProveedor = await serviciosProveedorService.obtenerServicioProveedorPorId(req.params.id);
        if (!servicioProveedor) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ServicioProveedor no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ServicioProveedor obtenido exitosamente.',
            data: servicioProveedor,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarServicioProveedor = async (req, res) => {
    try {
        const servicioProveedorActualizado = await serviciosProveedorService.actualizarServicioProveedor(req.params.id, req.body);
        if (!servicioProveedorActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ServicioProveedor no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'ServicioProveedor actualizado exitosamente.',
            data: servicioProveedorActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarServicioProveedor = async (req, res) => {
    try {
        const servicioProveedorEliminado = await serviciosProveedorService.eliminarServicioProveedor(req.params.id);
        if (!servicioProveedorEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'ServicioProveedor no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'ServicioProveedor eliminado exitosamente.',
            data: servicioProveedorEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearServicioProveedor,
    obtenerServiciosProveedor,
    obtenerServicioProveedorPorId,
    actualizarServicioProveedor,
    eliminarServicioProveedor
}
