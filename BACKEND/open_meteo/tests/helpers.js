/**
 * Helpers compartidos por las pruebas del modulo de clima.
 * Este archivo no termina en .test.js, por lo que node --test no lo
 * ejecuta como suite.
 */

function fechasDesde(inicio, cantidad) {
  const [anio, mes, dia] = inicio.split('-').map(Number);
  const fechas = [];

  for (let indice = 0; indice < cantidad; indice += 1) {
    const fecha = new Date(Date.UTC(anio, mes - 1, dia + indice));
    fechas.push(fecha.toISOString().slice(0, 10));
  }

  return fechas;
}

function crearPayload(opciones = {}) {
  const {
    latitudes = [10.391],
    longitudes = [-75.479],
    fechas = fechasDesde('2026-06-01', 3),
    timezone = 'America/Bogota',
    weatherCodes = fechas.map(() => 1),
    temperatureMax = fechas.map(() => 28),
    temperatureMin = fechas.map(() => 20),
    precipitationProbabilityMax = fechas.map(() => 10),
    precipitationSum = fechas.map(() => 0),
    windSpeedMax = fechas.map(() => 8),
  } = opciones;

  const construirUbicacion = (latitud, longitud) => ({
    latitude: latitud,
    longitude: longitud,
    timezone,
    timezone_abbreviation: 'GMT-5',
    utc_offset_seconds: -18000,
    elevation: 100,
    daily_units: {
      time: 'iso8601',
      temperature_2m_max: '°C',
      temperature_2m_min: '°C',
      precipitation_probability_max: '%',
      precipitation_sum: 'mm',
      wind_speed_10m_max: 'km/h',
      weather_code: 'wmo code',
    },
    daily: {
      time: [...fechas],
      temperature_2m_max: [...temperatureMax],
      temperature_2m_min: [...temperatureMin],
      precipitation_probability_max: [...precipitationProbabilityMax],
      precipitation_sum: [...precipitationSum],
      wind_speed_10m_max: [...windSpeedMax],
      weather_code: [...weatherCodes],
    },
  });

  if (latitudes.length === 1) {
    return construirUbicacion(latitudes[0], longitudes[0]);
  }

  return latitudes.map((latitud, indice) => construirUbicacion(latitud, longitudes[indice]));
}

function crearRespuesta(cuerpo, opciones = {}) {
  const { status = 200, headers = {} } = opciones;
  const cabeceras = Object.fromEntries(
    Object.entries(headers).map(([clave, valor]) => [clave.toLowerCase(), valor])
  );

  return {
    status,
    ok: status >= 200 && status < 300,
    headers: {
      get(nombre) {
        return cabeceras[String(nombre).toLowerCase()] ?? null;
      },
    },
    async text() {
      if (typeof cuerpo === 'string') {
        return cuerpo;
      }
      return JSON.stringify(cuerpo);
    },
  };
}

function crearClienteFalso(resultado) {
  const llamadas = [];

  return {
    llamadas,
    async obtenerPronostico(parametros) {
      llamadas.push(parametros);
      if (resultado instanceof Error) {
        throw resultado;
      }
      if (typeof resultado === 'function') {
        return resultado(parametros);
      }
      return resultado;
    },
  };
}

module.exports = {
  fechasDesde,
  crearPayload,
  crearRespuesta,
  crearClienteFalso,
};
