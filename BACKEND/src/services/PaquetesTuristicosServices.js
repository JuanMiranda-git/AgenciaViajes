const PaquetesTuristicos = require('../models/PaquetesTuristicos');
const Database = require('../config/database');
const AppError = require('../utils/AppError');

// ---------------------------------------------------------------------
// Helpers de compatibilidad CRUD
//
// Estos helpers validan los limites de latitud/longitud y la zona
// horaria al persistir. No contienen logica climatica: solo protegen
// las columnas que el CRUD ya expone.
// ---------------------------------------------------------------------

function estaVacio(valor) {
    return valor === null || valor === undefined || String(valor).trim() === '';
}

function aNumeroONull(valor) {
    if (estaVacio(valor)) {
        return null;
    }

    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : null;
}

function zonaHorariaValida(zona) {
    if (zona === 'auto') {
        return true;
    }

    if (typeof zona !== 'string' || zona.trim() === '') {
        return false;
    }

    try {
        new Intl.DateTimeFormat('en-US', { timeZone: zona }).format(new Date());
        return true;
    } catch {
        return false;
    }
}

class PaquetesTuristicosServices {
    constructor() {
        this.paquetesTuristicos = [];
        this.database = new Database();
    }

    /**
     * Normaliza y valida los campos de ubicacion del paquete.
     * Si llega idDestino, las columnas legacy se sincronizan con el
     * destino (decision v3).
     */
    async normalizarUbicacion(data) {
        let idDestino = null;
        let latitud = aNumeroONull(data.latitud);
        let longitud = aNumeroONull(data.longitud);
        let zonaHoraria = estaVacio(data.zonaHoraria) ? 'auto' : data.zonaHoraria;

        if (!estaVacio(data.idDestino)) {
            const id = Number(data.idDestino);
            if (!Number.isInteger(id) || id <= 0) {
                throw AppError.validacion('El campo "idDestino" debe ser un entero positivo.');
            }

            const filas = await this.database.ejecutarConsulta(
                'SELECT id_destino, latitud, longitud, zona_horaria FROM destinos WHERE id_destino = ?',
                [id]
            );

            if (!filas || filas.length === 0) {
                throw AppError.validacion(`No existe el destino con id ${id}.`);
            }

            const destino = filas[0];
            idDestino = id;
            latitud = aNumeroONull(destino.latitud);
            longitud = aNumeroONull(destino.longitud);
            zonaHoraria = estaVacio(destino.zona_horaria) ? 'auto' : destino.zona_horaria;
        }

        if ((latitud === null) !== (longitud === null)) {
            throw AppError.validacion('Los campos "latitud" y "longitud" deben enviarse juntos.');
        }

        if (latitud !== null && (latitud < -90 || latitud > 90)) {
            throw AppError.validacion('La "latitud" debe estar entre -90 y 90.');
        }

        if (longitud !== null && (longitud < -180 || longitud > 180)) {
            throw AppError.validacion('La "longitud" debe estar entre -180 y 180.');
        }

        if (!zonaHorariaValida(zonaHoraria)) {
            throw AppError.validacion(
                'La "zonaHoraria" debe ser "auto" o un identificador IANA valido (por ejemplo America/Bogota).'
            );
        }

        return { idDestino, latitud, longitud, zonaHoraria };
    }

    /**
     * Crea un nuevo registro en la tabla 'paquetes_turisticos'.
     */
    async crearPaqueteTuristico(data) {
        try {
            const ubicacion = await this.normalizarUbicacion(data);

            const nuevoPaqueteTuristico = new PaquetesTuristicos(
                data.id ?? null,
                data.nombre,
                data.descripcion,
                data.destinoPrincipal,
                data.tipoDestino,
                data.precioBase,
                data.fechaInicio,
                data.fechaFin,
                data.capacidadMaxima,
                data.estado ?? 'borrador',
                data.createdAt ?? null,
                data.updatedAt ?? null,
                ubicacion.idDestino,
                ubicacion.latitud,
                ubicacion.longitud,
                ubicacion.zonaHoraria
            );

            const result = await this.database.ejecutarConsulta(
                'INSERT INTO paquetes_turisticos (nombre, descripcion, destino_principal, tipo_destino, precio_base, fecha_inicio, fecha_fin, capacidad_maxima, estado, id_destino, latitud, longitud, zona_horaria) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    nuevoPaqueteTuristico.getNombre(),
                    nuevoPaqueteTuristico.getDescripcion(),
                    nuevoPaqueteTuristico.getDestinoPrincipal(),
                    nuevoPaqueteTuristico.getTipoDestino(),
                    nuevoPaqueteTuristico.getPrecioBase(),
                    nuevoPaqueteTuristico.getFechaInicio(),
                    nuevoPaqueteTuristico.getFechaFin(),
                    nuevoPaqueteTuristico.getCapacidadMaxima(),
                    nuevoPaqueteTuristico.getEstado(),
                    nuevoPaqueteTuristico.getIdDestino(),
                    nuevoPaqueteTuristico.getLatitud(),
                    nuevoPaqueteTuristico.getLongitud(),
                    nuevoPaqueteTuristico.getZonaHoraria()
                ]
            );

            return {
                success: true,
                message: 'PaqueteTuristico creado correctamente',
                id: result.insertId
            };
        } catch (error) {
            if (!(error instanceof AppError)) {
                console.error('Error al crear PaqueteTuristico:', error);
            }
            throw error;
        }
    }

    /**
     * Obtiene todos los registros de la tabla 'paquetes_turisticos' como un array de objetos JSON.
     */
    async obtenerPaquetesTuristicos() {
        try {
            const rows = await this.database.ejecutarConsulta('SELECT * FROM paquetes_turisticos');
            return rows.map(row => new PaquetesTuristicos(
                row.id_paquete,
                row.nombre,
                row.descripcion,
                row.destino_principal,
                row.tipo_destino,
                row.precio_base,
                row.fecha_inicio,
                row.fecha_fin,
                row.capacidad_maxima,
                row.estado,
                row.created_at,
                row.updated_at,
                row.id_destino ?? null,
                row.latitud ?? null,
                row.longitud ?? null,
                row.zona_horaria ?? null
            ).toJSON());
        } catch (error) {
            console.error('Error al obtener PaquetesTuristicos:', error);
            throw error;
        }
    }

    /**
     * Obtiene un registro de la tabla 'paquetes_turisticos' por su id.
     */
    async obtenerPaqueteTuristicoPorId(id) {
        try {
            const rows = await this.database.ejecutarConsulta(
                'SELECT * FROM paquetes_turisticos WHERE id_paquete = ?',
                [id]
            );

            if (!rows || rows.length === 0) {
                return null;
            }

            const row = rows[0];
            return new PaquetesTuristicos(
                row.id_paquete,
                row.nombre,
                row.descripcion,
                row.destino_principal,
                row.tipo_destino,
                row.precio_base,
                row.fecha_inicio,
                row.fecha_fin,
                row.capacidad_maxima,
                row.estado,
                row.created_at,
                row.updated_at,
                row.id_destino ?? null,
                row.latitud ?? null,
                row.longitud ?? null,
                row.zona_horaria ?? null
            ).toJSON();
        } catch (error) {
            console.error('Error al obtener PaqueteTuristico por id:', error);
            throw error;
        }
    }

    /**
     * Actualiza un registro de la tabla 'paquetes_turisticos' y retorna el objeto actualizado como JSON.
     */
    async actualizarPaqueteTuristico(id, data) {
        try {
            const ubicacion = await this.normalizarUbicacion(data);

            const registroActualizado = new PaquetesTuristicos(
                id,
                data.nombre,
                data.descripcion,
                data.destinoPrincipal,
                data.tipoDestino,
                data.precioBase,
                data.fechaInicio,
                data.fechaFin,
                data.capacidadMaxima,
                data.estado ?? 'borrador',
                data.createdAt ?? null,
                data.updatedAt ?? null,
                ubicacion.idDestino,
                ubicacion.latitud,
                ubicacion.longitud,
                ubicacion.zonaHoraria
            );

            const result = await this.database.ejecutarConsulta(
                'UPDATE paquetes_turisticos SET nombre = ?, descripcion = ?, destino_principal = ?, tipo_destino = ?, precio_base = ?, fecha_inicio = ?, fecha_fin = ?, capacidad_maxima = ?, estado = ?, id_destino = ?, latitud = ?, longitud = ?, zona_horaria = ? WHERE id_paquete = ?',
                [
                    registroActualizado.getNombre(),
                    registroActualizado.getDescripcion(),
                    registroActualizado.getDestinoPrincipal(),
                    registroActualizado.getTipoDestino(),
                    registroActualizado.getPrecioBase(),
                    registroActualizado.getFechaInicio(),
                    registroActualizado.getFechaFin(),
                    registroActualizado.getCapacidadMaxima(),
                    registroActualizado.getEstado(),
                    registroActualizado.getIdDestino(),
                    registroActualizado.getLatitud(),
                    registroActualizado.getLongitud(),
                    registroActualizado.getZonaHoraria(),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return null;
            }

            return registroActualizado.toJSON();
        } catch (error) {
            if (!(error instanceof AppError)) {
                console.error('Error al actualizar PaqueteTuristico:', error);
            }
            throw error;
        }
    }

    /**
     * Elimina un registro de la tabla 'paquetes_turisticos' y retorna true si la eliminación fue exitosa.
     */
    async eliminarPaqueteTuristico(id) {
        try {
            const result = await this.database.ejecutarConsulta(
                'DELETE FROM paquetes_turisticos WHERE id_paquete = ?',
                [id]
            );

            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar PaqueteTuristico:', error);
            throw error;
        }
    }
}

module.exports = PaquetesTuristicosServices;
