// ==========================================================
// controllers/ClientesController.js
// Capa de controladores: maneja la entrada/salida HTTP de cada
// endpoint (req/res), delega la logica de negocio al service y
// se encarga de responder con el formato JSON estandar de la API.
// ==========================================================

const ClientesServices = require('../services/ClientesServices');
const CODIGOS_HTTP = require('../utils/codigosHttp');

const clientesService = new ClientesServices();

const crearCliente = async (req, res) => {
    try {
        const nuevoCliente = await clientesService.crearCliente(req.body);

        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Cliente creado exitosamente.',
            data: nuevoCliente,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerClientes = async (req, res) => {
    try {
        const clientes = await clientesService.obtenerClientes();
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Clientes obtenidos exitosamente.',
            data: clientes,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const obtenerClientePorId = async (req, res) => {
    try {
        const cliente = await clientesService.obtenerClientePorId(req.params.id);
        if (!cliente) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Cliente no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Cliente obtenido exitosamente.',
            data: cliente,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const actualizarCliente = async (req, res) => {
    try {
        const clienteActualizado = await clientesService.actualizarCliente(req.params.id, req.body);
        if (!clienteActualizado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Cliente no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.CREADO).json({
            success: true,
            message: 'Cliente actualizado exitosamente.',
            data: clienteActualizado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

const eliminarCliente = async (req, res) => {
    try {
        const clienteEliminado = await clientesService.eliminarCliente(req.params.id);
        if (!clienteEliminado) {
            return res.status(CODIGOS_HTTP.NO_ENCONTRADO).json({
                success: false,
                message: 'Cliente no encontrado.',
                data: null,
            });
        }
        res.status(CODIGOS_HTTP.OBTENIDO).json({
            success: true,
            message: 'Cliente eliminado exitosamente.',
            data: clienteEliminado,
        });
    } catch (error) {
        res.status(CODIGOS_HTTP.ERROR_INTERNO).json({ message: error.message });
    }
}

module.exports = {
    crearCliente,
    obtenerClientes,
    obtenerClientePorId,
    actualizarCliente,
    eliminarCliente
}
