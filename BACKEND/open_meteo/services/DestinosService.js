/**
 * open_meteo/services/DestinosService.js
 * ---------------------------------------------------------------------
 * Resuelve las coordenadas y la zona horaria de paquetes e itinerarios.
 *
 * Orden de resolucion de coordenadas (decision v3):
 *   1. destino referenciado por paquete.id_destino;
 *   2. columnas legacy del paquete (latitud/longitud);
 *   3. si tampoco hay coordenadas validas -> 400 DESTINO_SIN_COORDENADAS.
 *
 * La zona horaria se devuelve como string o null. Un valor invalido se
 * ignora (null); WeatherService aplica WEATHER_DEFAULT_TIMEZONE.
 */

const Database = require('../../src/config/database');
const { aFechaISO } = require('../../src/utils/fechas');
const {
  esLatitudValida,
  esLongitudValida,
  zonaHorariaValida,
  redondearCoordenada,
} = require('../utils/coordenadas');
const WeatherError = require('./WeatherError');

function esErrorDeEsquema(error) {
  if (!error) {
    return false;
  }

  const codigos = ['ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR', 'ER_UNKNOWN_TABLE'];
  if (codigos.includes(error.code)) {
    return true;
  }

  const mensaje = String(error.message || '');
  return mensaje.includes('destinos') || mensaje.includes('id_destino');
}

class DestinosService {
  constructor(opciones = {}) {
    this.database = opciones.database || new Database();
  }

  // ------------------------------------------------------------------
  // Consultas
  // ------------------------------------------------------------------

  async obtenerPaquete(id) {
    const consultaConDestino = `
      SELECT
        p.id_paquete,
        p.nombre,
        p.fecha_inicio,
        p.fecha_fin,
        p.id_destino,
        p.latitud AS paquete_latitud,
        p.longitud AS paquete_longitud,
        p.zona_horaria AS paquete_zona_horaria,
        d.latitud AS destino_latitud,
        d.longitud AS destino_longitud,
        d.zona_horaria AS destino_zona_horaria,
        d.nombre AS destino_nombre
      FROM paquetes_turisticos p
      LEFT JOIN destinos d ON d.id_destino = p.id_destino
      WHERE p.id_paquete = ?
    `;

    const consultaLegacy = `
      SELECT
        p.id_paquete,
        p.nombre,
        p.fecha_inicio,
        p.fecha_fin,
        p.latitud,
        p.longitud,
        p.zona_horaria
      FROM paquetes_turisticos p
      WHERE p.id_paquete = ?
    `;

    try {
      const filas = await this.database.ejecutarConsulta(consultaConDestino, [id]);
      return filas && filas.length > 0 ? filas[0] : null;
    } catch (error) {
      if (!esErrorDeEsquema(error)) {
        throw error;
      }
      const filas = await this.database.ejecutarConsulta(consultaLegacy, [id]);
      return filas && filas.length > 0 ? filas[0] : null;
    }
  }

  async obtenerItinerario(id) {
    const consultaConDestino = `
      SELECT
        i.id_itinerario,
        i.nombre,
        i.fecha_inicio,
        i.fecha_fin,
        p.id_paquete,
        p.nombre AS paquete_nombre,
        p.fecha_inicio AS paquete_fecha_inicio,
        p.fecha_fin AS paquete_fecha_fin,
        p.id_destino,
        p.latitud AS paquete_latitud,
        p.longitud AS paquete_longitud,
        p.zona_horaria AS paquete_zona_horaria,
        d.latitud AS destino_latitud,
        d.longitud AS destino_longitud,
        d.zona_horaria AS destino_zona_horaria
      FROM itinerarios i
      INNER JOIN paquetes_turisticos p ON p.id_paquete = i.id_paquete
      LEFT JOIN destinos d ON d.id_destino = p.id_destino
      WHERE i.id_itinerario = ?
    `;

    const consultaLegacy = `
      SELECT
        i.id_itinerario,
        i.nombre,
        i.fecha_inicio,
        i.fecha_fin,
        p.id_paquete,
        p.nombre AS paquete_nombre,
        p.fecha_inicio AS paquete_fecha_inicio,
        p.fecha_fin AS paquete_fecha_fin,
        p.latitud,
        p.longitud,
        p.zona_horaria
      FROM itinerarios i
      INNER JOIN paquetes_turisticos p ON p.id_paquete = i.id_paquete
      WHERE i.id_itinerario = ?
    `;

    try {
      const filas = await this.database.ejecutarConsulta(consultaConDestino, [id]);
      return filas && filas.length > 0 ? filas[0] : null;
    } catch (error) {
      if (!esErrorDeEsquema(error)) {
        throw error;
      }
      const filas = await this.database.ejecutarConsulta(consultaLegacy, [id]);
      return filas && filas.length > 0 ? filas[0] : null;
    }
  }

  /**
   * Paradas con destino propio de un itinerario.
   *
   * El esquema base no tiene id_destino en actividades_itinerario. Si una
   * migracion futura lo agrega, esta consulta lo aprovecha; si la columna
   * no existe, se devuelve una lista vacia sin romper la peticion.
   */
  async obtenerParadasItinerario(id) {
    try {
      // El esquema base no tiene id_destino en actividades_itinerario.
      // Consultamos information_schema para no provocar un error de SQL
      // en cada peticion cuando la columna no existe.
      const columnas = await this.database.ejecutarConsulta(
        `
          SELECT COUNT(*) AS total
          FROM information_schema.COLUMNS
          WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'actividades_itinerario'
            AND COLUMN_NAME = 'id_destino'
        `
      );

      const total = columnas && columnas[0] ? Number(columnas[0].total) : 0;
      if (total === 0) {
        return [];
      }

      const filas = await this.database.ejecutarConsulta(
        `
          SELECT DISTINCT d.latitud, d.longitud, d.zona_horaria
          FROM actividades_itinerario a
          INNER JOIN destinos d ON d.id_destino = a.id_destino
          WHERE a.id_itinerario = ?
        `,
        [id]
      );
      return Array.isArray(filas) ? filas : [];
    } catch {
      return [];
    }
  }

  // ------------------------------------------------------------------
  // Resolucion publica
  // ------------------------------------------------------------------

  /**
   * @returns {Promise<null|{id:number,nombre:string,latitudes:number[],longitudes:number[],zonaHoraria:string|null,fechas:{inicio:string|null,fin:string|null},origenCoordenadas:string}>}
   */
  async resolverPaquete(id) {
    const fila = await this.obtenerPaquete(id);

    if (!fila) {
      return null;
    }

    const coordenadas = this.resolverCoordenadas(fila);

    return {
      id: fila.id_paquete,
      nombre: fila.nombre,
      latitudes: [coordenadas.latitud],
      longitudes: [coordenadas.longitud],
      zonaHoraria: this.resolverZonaHoraria(fila),
      fechas: {
        inicio: aFechaISO(fila.fecha_inicio),
        fin: aFechaISO(fila.fecha_fin),
      },
      origenCoordenadas: coordenadas.origen,
    };
  }

  /**
   * @returns {Promise<null|{id:number,nombre:string,latitudes:number[],longitudes:number[],zonaHoraria:string|null,fechas:{inicio:string|null,fin:string|null},origenCoordenadas:string,paradas:number}>}
   */
  async resolverItinerario(id) {
    const fila = await this.obtenerItinerario(id);

    if (!fila) {
      return null;
    }

    const coordenadas = this.resolverCoordenadas(fila);
    const latitudes = [coordenadas.latitud];
    const longitudes = [coordenadas.longitud];

    const paradas = await this.obtenerParadasItinerario(id);
    const claves = new Set([
      `${redondearCoordenada(coordenadas.latitud)},${redondearCoordenada(coordenadas.longitud)}`,
    ]);

    paradas.forEach((parada) => {
      const latitud = Number(parada.latitud);
      const longitud = Number(parada.longitud);

      if (!esLatitudValida(latitud) || !esLongitudValida(longitud)) {
        return;
      }

      const clave = `${redondearCoordenada(latitud)},${redondearCoordenada(longitud)}`;
      if (claves.has(clave)) {
        return;
      }

      claves.add(clave);
      latitudes.push(latitud);
      longitudes.push(longitud);
    });

    const inicio = aFechaISO(fila.fecha_inicio) || aFechaISO(fila.paquete_fecha_inicio);
    const fin = aFechaISO(fila.fecha_fin) || aFechaISO(fila.paquete_fecha_fin);

    return {
      id: fila.id_itinerario,
      nombre: fila.nombre,
      latitudes,
      longitudes,
      zonaHoraria: this.resolverZonaHoraria(fila),
      fechas: { inicio, fin },
      origenCoordenadas: coordenadas.origen,
      paradas: latitudes.length - 1,
    };
  }

  // ------------------------------------------------------------------
  // Helpers puros (utiles para pruebas)
  // ------------------------------------------------------------------

  resolverCoordenadas(fila) {
    const latitudDestino = fila.destino_latitud ?? fila.latitud_destino;
    const longitudDestino = fila.destino_longitud ?? fila.longitud_destino;

    if (esLatitudValida(latitudDestino) && esLongitudValida(longitudDestino)) {
      return {
        latitud: Number(latitudDestino),
        longitud: Number(longitudDestino),
        origen: 'destino',
      };
    }

    const latitudPaquete = fila.paquete_latitud ?? fila.latitud;
    const longitudPaquete = fila.paquete_longitud ?? fila.longitud;

    if (esLatitudValida(latitudPaquete) && esLongitudValida(longitudPaquete)) {
      return {
        latitud: Number(latitudPaquete),
        longitud: Number(longitudPaquete),
        origen: 'paquete',
      };
    }

    throw WeatherError.destinoSinCoordenadas(
      'El paquete o su destino no tienen coordenadas validas configuradas.'
    );
  }

  resolverZonaHoraria(fila) {
    const candidatas = [
      fila.destino_zona_horaria,
      fila.paquete_zona_horaria,
      fila.zona_horaria,
    ];

    for (const candidata of candidatas) {
      if (zonaHorariaValida(candidata)) {
        return candidata;
      }
    }

    return null;
  }
}

module.exports = DestinosService;
