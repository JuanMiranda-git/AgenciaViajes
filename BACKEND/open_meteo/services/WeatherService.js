/**
 * open_meteo/services/WeatherService.js
 * ---------------------------------------------------------------------
 * Orquestador del clima: validacion -> cache -> cliente -> normalizacion
 * -> fallback.
 *
 * Contrato hacia el controlador:
 *   - devuelve SIEMPRE un objeto data con status en
 *     available | partial | fallback | unavailable;
 *   - los fallos del proveedor no se propagan como 5xx: se convierten en
 *     status fallback/unavailable con data.error;
 *   - los errores de validacion (400) y recurso inexistente (404) si se
 *     propagan como WeatherError para que el controlador fije el HTTP.
 */

const OpenMeteoClient = require('./OpenMeteoClient');
const WeatherCache = require('./WeatherCache');
const WeatherNormalizer = require('./WeatherNormalizer');
const DestinosService = require('./DestinosService');
const WeatherError = require('./WeatherError');
const { crearConfig } = require('../utils/entorno');
const { obtenerAtribucion } = require('../utils/atribucion');
const {
  normalizarListasCoordenadas,
  resolverZonaHoraria,
  construirClaveCache,
  hoyISO,
  sumarDiasISO,
  restarDiasISO,
  diferenciaDiasISO,
  listarFechas,
} = require('../utils/coordenadas');
const { aFechaISO } = require('../../src/utils/fechas');

const ESTADOS_VALIDOS = Object.freeze([
  'available',
  'partial',
  'fallback',
  'unavailable',
]);

function estaVacio(valor) {
  return valor === null || valor === undefined || String(valor).trim() === '';
}

class WeatherService {
  constructor(opciones = {}) {
    this.config = { ...crearConfig(), ...(opciones.config || {}) };

    const proveedorAhora = opciones.ahora || (() => new Date());
    this.ahora = () => {
      const valor = proveedorAhora();
      return valor instanceof Date ? valor : new Date(valor);
    };
    this.ahoraMs = () => this.ahora().getTime();

    this.cliente = opciones.cliente || new OpenMeteoClient(this.config);
    this.cache =
      opciones.cache ||
      new WeatherCache({
        ttlMs: this.config.cacheTtlMs,
        staleMaxMs: this.config.staleMaxMs,
        maxEntries: this.config.cacheMaxEntries,
        ahora: this.ahoraMs,
      });
    this.normalizer = opciones.normalizer || new WeatherNormalizer();
    this.destinos =
      opciones.destinos ||
      new DestinosService({
        database: opciones.database,
      });
  }

  // ------------------------------------------------------------------
  // API publica
  // ------------------------------------------------------------------

  async obtenerClima(opciones = {}) {
    const entrada = this.#prepararEntrada(opciones);
    const disponibilidad = this.#calcularDisponibilidad(entrada);

    if (disponibilidad.status === 'unavailable') {
      return this.#construirData({
        status: 'unavailable',
        entrada,
        disponibilidad,
        datos: null,
        error: null,
        cacheInfo: { hit: false, stale: false },
      });
    }

    const clave = construirClaveCache({
      latitudes: entrada.latitudes,
      longitudes: entrada.longitudes,
      zonaHoraria: entrada.zonaHoraria,
      fechaInicio: disponibilidad.effectiveStartDate,
      fechaFin: disponibilidad.effectiveEndDate,
      precision: this.config.precisionCoordenadas,
    });

    if (!entrada.refresh) {
      const enCache = this.cache.obtener(clave);
      if (enCache) {
        return this.#construirData({
          status: disponibilidad.status,
          entrada,
          disponibilidad,
          datos: enCache,
          error: null,
          cacheInfo: { hit: true, stale: false },
        });
      }
    }

    try {
      const payload = await this.cliente.obtenerPronostico({
        latitudes: entrada.latitudes,
        longitudes: entrada.longitudes,
        timezone: entrada.zonaHoraria,
        startDate: disponibilidad.effectiveStartDate,
        endDate: disponibilidad.effectiveEndDate,
        maxUbicaciones: this.config.maxUbicaciones,
      });

      const locations = this.normalizer.normalizar(payload, {
        latitudes: entrada.latitudes,
        longitudes: entrada.longitudes,
        zonaHoraria: entrada.zonaHoraria,
        fechasSolicitadas: listarFechas(
          disponibilidad.effectiveStartDate,
          disponibilidad.effectiveEndDate
        ),
      });

      const datos = {
        locations,
        zonaHoraria: entrada.zonaHoraria,
        generadoEn: this.ahora().toISOString(),
      };

      this.cache.guardar(clave, datos);

      return this.#construirData({
        status: disponibilidad.status,
        entrada,
        disponibilidad,
        datos,
        error: null,
        cacheInfo: { hit: false, stale: false },
      });
    } catch (error) {
      if (this.#esErrorDeSolicitud(error)) {
        throw error;
      }

      const expirado = this.cache.obtenerExpirado(clave, this.config.staleMaxMs);
      const errorDto = this.#errorDto(error);

      if (expirado) {
        return this.#construirData({
          status: 'fallback',
          entrada,
          disponibilidad,
          datos: expirado,
          error: errorDto,
          cacheInfo: { hit: false, stale: true },
        });
      }

      return this.#construirData({
        status: 'unavailable',
        entrada,
        disponibilidad,
        datos: null,
        error: errorDto,
        cacheInfo: { hit: false, stale: false },
      });
    }
  }

  async obtenerClimaPaquete(id, opciones = {}) {
    const resolucion = await this.destinos.resolverPaquete(id);

    if (!resolucion) {
      throw WeatherError.noEncontrado(`No existe el paquete turistico con id ${id}.`);
    }

    return this.obtenerClima({
      ...opciones,
      latitudes: resolucion.latitudes,
      longitudes: resolucion.longitudes,
      zonaHorariaRecurso: resolucion.zonaHoraria,
      fechasRecurso: resolucion.fechas,
    });
  }

  async obtenerClimaItinerario(id, opciones = {}) {
    const resolucion = await this.destinos.resolverItinerario(id);

    if (!resolucion) {
      throw WeatherError.noEncontrado(`No existe el itinerario con id ${id}.`);
    }

    return this.obtenerClima({
      ...opciones,
      latitudes: resolucion.latitudes,
      longitudes: resolucion.longitudes,
      zonaHorariaRecurso: resolucion.zonaHoraria,
      fechasRecurso: resolucion.fechas,
    });
  }

  // ------------------------------------------------------------------
  // Validacion y planificacion
  // ------------------------------------------------------------------

  #prepararEntrada(opciones) {
    const latitudesRaw = opciones.latitudes ?? opciones.latitude;
    const longitudesRaw = opciones.longitudes ?? opciones.longitude;

    const { latitudes, longitudes } = normalizarListasCoordenadas(
      latitudesRaw,
      longitudesRaw,
      { maxUbicaciones: this.config.maxUbicaciones }
    );

    const resolucionZona = resolverZonaHoraria({
      solicitada: opciones.timezone,
      destino: opciones.zonaHorariaRecurso,
      defecto: this.config.zonaHorariaDefecto,
    });

    let forecastDaysSolicitado = null;
    if (!estaVacio(opciones.forecastDays)) {
      const numero = Number(opciones.forecastDays);
      if (
        !Number.isInteger(numero) ||
        numero < 1 ||
        numero > this.config.diasPronosticoMax
      ) {
        throw WeatherError.validacion(
          `El parametro "forecastDays" debe ser un entero entre 1 y ${this.config.diasPronosticoMax}.`
        );
      }
      forecastDaysSolicitado = numero;
    }

    const hoy = hoyISO(this.ahora());
    const tieneInicio = !estaVacio(opciones.startDate);
    const tieneFin = !estaVacio(opciones.endDate);

    let inicioSolicitado;
    let finSolicitado;
    let origenFechas;

    if (tieneInicio || tieneFin) {
      if (!tieneInicio || !tieneFin) {
        throw WeatherError.validacion(
          'Debes enviar "startDate" y "endDate" juntos.'
        );
      }

      const inicio = aFechaISO(opciones.startDate);
      const fin = aFechaISO(opciones.endDate);

      if (!inicio || !fin) {
        throw WeatherError.validacion(
          'Las fechas deben tener el formato AAAA-MM-DD y ser fechas reales.'
        );
      }

      if (inicio < hoy) {
        throw WeatherError.validacion(
          '"startDate" no puede ser anterior a la fecha actual.'
        );
      }

      if (fin < inicio) {
        throw WeatherError.validacion(
          '"endDate" no puede ser anterior a "startDate".'
        );
      }

      inicioSolicitado = inicio;
      finSolicitado = fin;
      origenFechas = 'query';
    } else if (forecastDaysSolicitado !== null) {
      inicioSolicitado = hoy;
      finSolicitado = sumarDiasISO(hoy, forecastDaysSolicitado - 1);
      origenFechas = 'forecastDays';
    } else if (opciones.fechasRecurso && opciones.fechasRecurso.inicio) {
      const inicio = aFechaISO(opciones.fechasRecurso.inicio);
      const fin = aFechaISO(opciones.fechasRecurso.fin) || inicio;

      if (!inicio || !fin || fin < inicio) {
        inicioSolicitado = hoy;
        finSolicitado = sumarDiasISO(hoy, this.config.diasPronosticoDefecto - 1);
        origenFechas = 'defecto';
      } else {
        inicioSolicitado = inicio;
        finSolicitado = fin;
        origenFechas = 'recurso';
      }
    } else {
      inicioSolicitado = hoy;
      finSolicitado = sumarDiasISO(hoy, this.config.diasPronosticoDefecto - 1);
      origenFechas = 'defecto';
    }

    return {
      latitudes,
      longitudes,
      zonaHoraria: resolucionZona.zonaHoraria,
      zonaHorariaOrigen: resolucionZona.origen,
      zonaHorariaSolicitada: estaVacio(opciones.timezone) ? null : opciones.timezone,
      forecastDaysSolicitado,
      inicioSolicitado,
      finSolicitado,
      origenFechas,
      refresh: opciones.refresh === true || opciones.refresh === 'true',
    };
  }

  #calcularDisponibilidad(entrada) {
    const disponibleInicio = hoyISO(this.ahora());
    const disponibleFin = sumarDiasISO(
      disponibleInicio,
      this.config.diasPronosticoMax - 1
    );

    let status = 'available';
    let motivo = null;
    let recommendedCheckDate = null;
    let inicioEfectivo = entrada.inicioSolicitado;
    let finEfectivo = entrada.finSolicitado;
    let daysOutsideWindow = 0;

    if (entrada.finSolicitado < disponibleInicio) {
      status = 'unavailable';
      motivo = 'pasado';
      inicioEfectivo = null;
      finEfectivo = null;
      daysOutsideWindow = Math.abs(
        diferenciaDiasISO(entrada.finSolicitado, disponibleInicio) || 0
      );
    } else if (entrada.inicioSolicitado > disponibleFin) {
      status = 'unavailable';
      motivo = 'lejano';
      inicioEfectivo = null;
      finEfectivo = null;
      recommendedCheckDate = restarDiasISO(
        entrada.inicioSolicitado,
        this.config.diasPronosticoMax - 1
      );
      daysOutsideWindow =
        (diferenciaDiasISO(disponibleFin, entrada.inicioSolicitado) || 0) + 1;
    } else {
      if (entrada.inicioSolicitado < disponibleInicio) {
        inicioEfectivo = disponibleInicio;
        status = 'partial';
        daysOutsideWindow +=
          diferenciaDiasISO(entrada.inicioSolicitado, disponibleInicio) || 0;
      }

      if (entrada.finSolicitado > disponibleFin) {
        finEfectivo = disponibleFin;
        status = 'partial';
        daysOutsideWindow +=
          diferenciaDiasISO(disponibleFin, entrada.finSolicitado) || 0;
      }
    }

    return {
      status,
      motivo,
      requestedStartDate: entrada.inicioSolicitado,
      requestedEndDate: entrada.finSolicitado,
      availableStartDate: disponibleInicio,
      availableEndDate: disponibleFin,
      effectiveStartDate: inicioEfectivo,
      effectiveEndDate: finEfectivo,
      recommendedCheckDate,
      daysOutsideWindow,
    };
  }

  // ------------------------------------------------------------------
  // Construccion de la respuesta
  // ------------------------------------------------------------------

  #construirData({ status, entrada, disponibilidad, datos, error, cacheInfo }) {
    const locations = datos && Array.isArray(datos.locations) ? datos.locations : [];
    const daily = locations.length === 1 ? locations[0].daily : null;

    return {
      status: ESTADOS_VALIDOS.includes(status) ? status : 'unavailable',
      notice: this.#aviso(status, disponibilidad, error),
      attribution: obtenerAtribucion(),
      requested: {
        latitude:
          entrada.latitudes.length === 1 ? entrada.latitudes[0] : [...entrada.latitudes],
        longitude:
          entrada.longitudes.length === 1
            ? entrada.longitudes[0]
            : [...entrada.longitudes],
        timezone: entrada.zonaHorariaSolicitada,
        startDate: entrada.inicioSolicitado,
        endDate: entrada.finSolicitado,
        forecastDays: entrada.forecastDaysSolicitado,
      },
      effective: {
        startDate: disponibilidad.effectiveStartDate,
        endDate: disponibilidad.effectiveEndDate,
        timezone: entrada.zonaHoraria,
        timezoneSource: entrada.zonaHorariaOrigen,
        datesSource: entrada.origenFechas,
      },
      forecastAvailability: { ...disponibilidad },
      locations,
      daily,
      error: error || null,
      cache: {
        hit: Boolean(cacheInfo && cacheInfo.hit),
        stale: Boolean(cacheInfo && cacheInfo.stale),
      },
    };
  }

  #aviso(status, disponibilidad, error) {
    if (status === 'available') {
      return 'Pronostico disponible para las fechas solicitadas.';
    }

    if (status === 'partial') {
      return `El pronostico se recorto al horizonte maximo de ${this.config.diasPronosticoMax} dias. Las fechas fuera de la ventana no tienen datos.`;
    }

    if (status === 'fallback') {
      return 'No se pudo actualizar el pronostico; se muestran datos en cache de una consulta anterior.';
    }

    if (error) {
      return 'El proveedor de clima no esta disponible en este momento. Intenta mas tarde.';
    }

    if (disponibilidad.motivo === 'pasado') {
      return 'Las fechas solicitadas ya pasaron; no hay pronostico disponible.';
    }

    return `Las fechas solicitadas estan fuera del horizonte de pronostico de ${this.config.diasPronosticoMax} dias. Consulta de nuevo cerca de la fecha de viaje.`;
  }

  #errorDto(error) {
    if (error instanceof WeatherError) {
      return error.aJSON();
    }

    return {
      code: 'ERROR_INTERNO',
      message: 'Ocurrio un error interno al consultar el clima.',
      httpStatus: 500,
    };
  }

  #esErrorDeSolicitud(error) {
    return (
      error instanceof WeatherError &&
      ['VALIDACION', 'NO_ENCONTRADO', 'DESTINO_SIN_COORDENADAS'].includes(error.codigo)
    );
  }
}

module.exports = WeatherService;
module.exports.ESTADOS_VALIDOS = ESTADOS_VALIDOS;
