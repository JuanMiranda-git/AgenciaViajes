/**
 * open_meteo/services/WeatherNormalizer.js
 * ---------------------------------------------------------------------
 * Convierte el payload crudo de Open-Meteo en el DTO de la agencia.
 *
 * Responsabilidades:
 *   - alinear los dias solicitados con los dias devueltos (si falta un
 *     dia se conserva con valores null),
 *   - traducir codigos WMO a condition/advisory/travelNote,
 *   - construir un resumen y avisos operativos por ubicacion.
 */

const { obtenerCodigoClima } = require('../utils/weatherCodes');
const WeatherError = require('./WeatherError');

function numeroONull(valor, decimales = 1) {
  if (valor === null || valor === undefined || valor === '') {
    return null;
  }

  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return null;
  }

  const factor = 10 ** decimales;
  return Math.round(numero * factor) / factor;
}

function enteroONull(valor) {
  const numero = numeroONull(valor, 0);
  return numero === null ? null : Math.trunc(numero);
}

function construirDiaVacio(fecha) {
  return {
    date: fecha,
    temperatureMax: null,
    temperatureMin: null,
    precipitationProbabilityMax: null,
    precipitationSum: null,
    windSpeedMax: null,
    weatherCode: null,
    condition: null,
    category: null,
    advisory: null,
    travelNote: null,
    outdoorActivityRecommended: null,
  };
}

function construirDia(fecha, indice, daily) {
  const weatherCode = enteroONull(daily.weather_code ? daily.weather_code[indice] : null);
  const info = weatherCode === null ? null : obtenerCodigoClima(weatherCode);

  return {
    date: fecha,
    temperatureMax: numeroONull(daily.temperature_2m_max ? daily.temperature_2m_max[indice] : null),
    temperatureMin: numeroONull(daily.temperature_2m_min ? daily.temperature_2m_min[indice] : null),
    precipitationProbabilityMax: numeroONull(
      daily.precipitation_probability_max ? daily.precipitation_probability_max[indice] : null
    ),
    precipitationSum: numeroONull(daily.precipitation_sum ? daily.precipitation_sum[indice] : null),
    windSpeedMax: numeroONull(daily.wind_speed_10m_max ? daily.wind_speed_10m_max[indice] : null),
    weatherCode,
    condition: info ? info.descripcion : null,
    category: info ? info.categoria : null,
    advisory: info ? info.nivelAviso : null,
    travelNote: info ? info.notaOperativa : null,
    outdoorActivityRecommended: info ? info.actividadAlAireLibre : null,
  };
}

function calcularResumen(dias) {
  const conDatos = dias.filter(
    (dia) =>
      dia.temperatureMax !== null ||
      dia.temperatureMin !== null ||
      dia.precipitationSum !== null ||
      dia.weatherCode !== null
  );

  if (conDatos.length === 0) {
    return {
      diasConDatos: 0,
      temperaturaMaxima: null,
      temperaturaMinima: null,
      precipitacionTotal: null,
      probabilidadMaximaPrecipitacion: null,
      vientoMaximo: null,
      diasConLluvia: 0,
      codigoPredominante: null,
      condicionPredominante: null,
      outdoorActivityRecommended: null,
    };
  }

  const maximas = conDatos
    .map((dia) => dia.temperatureMax)
    .filter((valor) => valor !== null);
  const minimas = conDatos
    .map((dia) => dia.temperatureMin)
    .filter((valor) => valor !== null);
  const precipitaciones = conDatos
    .map((dia) => dia.precipitationSum)
    .filter((valor) => valor !== null);
  const probabilidades = conDatos
    .map((dia) => dia.precipitationProbabilityMax)
    .filter((valor) => valor !== null);
  const vientos = conDatos
    .map((dia) => dia.windSpeedMax)
    .filter((valor) => valor !== null);
  const codigos = conDatos
    .map((dia) => dia.weatherCode)
    .filter((valor) => valor !== null);

  const conteoCodigos = new Map();
  codigos.forEach((codigo) => {
    conteoCodigos.set(codigo, (conteoCodigos.get(codigo) || 0) + 1);
  });

  let codigoPredominante = null;
  let maximoConteo = 0;
  for (const [codigo, conteo] of conteoCodigos.entries()) {
    if (conteo > maximoConteo) {
      codigoPredominante = codigo;
      maximoConteo = conteo;
    }
  }

  const diasConLluvia = conDatos.filter(
    (dia) =>
      (dia.precipitationSum !== null && dia.precipitationSum > 0) ||
      dia.category === 'lluvia' ||
      dia.category === 'tormenta' ||
      dia.category === 'llovizna'
  ).length;

  const infoPredominante =
    codigoPredominante === null ? null : obtenerCodigoClima(codigoPredominante);

  const todosRecomiendan =
    conDatos.length > 0 &&
    conDatos.every((dia) => dia.outdoorActivityRecommended === true);

  return {
    diasConDatos: conDatos.length,
    temperaturaMaxima: maximas.length > 0 ? Math.max(...maximas) : null,
    temperaturaMinima: minimas.length > 0 ? Math.min(...minimas) : null,
    precipitacionTotal:
      precipitaciones.length > 0
        ? numeroONull(precipitaciones.reduce((total, valor) => total + valor, 0))
        : null,
    probabilidadMaximaPrecipitacion:
      probabilidades.length > 0 ? Math.max(...probabilidades) : null,
    vientoMaximo: vientos.length > 0 ? Math.max(...vientos) : null,
    diasConLluvia,
    codigoPredominante,
    condicionPredominante: infoPredominante ? infoPredominante.descripcion : null,
    outdoorActivityRecommended: todosRecomiendan,
  };
}

function calcularAvisos(resumen) {
  const avisos = [];

  if (resumen.vientoMaximo !== null) {
    if (resumen.vientoMaximo >= 40) {
      avisos.push({
        tipo: 'viento',
        nivel: 'alto',
        mensaje: `Vientos muy fuertes de hasta ${resumen.vientoMaximo} km/h. Evita actividades expuestas.`,
      });
    } else if (resumen.vientoMaximo >= 25) {
      avisos.push({
        tipo: 'viento',
        nivel: 'precaucion',
        mensaje: `Vientos moderados de hasta ${resumen.vientoMaximo} km/h. Asegura objetos sueltos.`,
      });
    }
  }

  if (resumen.temperaturaMaxima !== null) {
    if (resumen.temperaturaMaxima >= 40) {
      avisos.push({
        tipo: 'temperatura',
        nivel: 'alto',
        mensaje: `Calor extremo de hasta ${resumen.temperaturaMaxima} °C. Hidratate y evita el sol directo.`,
      });
    } else if (resumen.temperaturaMaxima >= 35) {
      avisos.push({
        tipo: 'temperatura',
        nivel: 'precaucion',
        mensaje: `Temperaturas altas de hasta ${resumen.temperaturaMaxima} °C. Lleva agua y proteccion solar.`,
      });
    }
  }

  if (resumen.temperaturaMinima !== null) {
    if (resumen.temperaturaMinima <= 0) {
      avisos.push({
        tipo: 'temperatura',
        nivel: 'alto',
        mensaje: `Temperaturas bajo cero de hasta ${resumen.temperaturaMinima} °C. Riesgo de hielo.`,
      });
    } else if (resumen.temperaturaMinima <= 5) {
      avisos.push({
        tipo: 'temperatura',
        nivel: 'precaucion',
        mensaje: `Temperaturas bajas de hasta ${resumen.temperaturaMinima} °C. Lleva abrigo.`,
      });
    }
  }

  if (resumen.probabilidadMaximaPrecipitacion !== null || resumen.precipitacionTotal !== null) {
    const probabilidad = resumen.probabilidadMaximaPrecipitacion ?? 0;
    const total = resumen.precipitacionTotal ?? 0;

    if (probabilidad >= 90 || total >= 50) {
      avisos.push({
        tipo: 'precipitacion',
        nivel: 'alto',
        mensaje: `Lluvia intensa probable (${probabilidad}% y ${total} mm acumulados). Ten un plan bajo techo.`,
      });
    } else if (probabilidad >= 70 || total >= 20) {
      avisos.push({
        tipo: 'precipitacion',
        nivel: 'precaucion',
        mensaje: `Lluvia probable (${probabilidad}% y ${total} mm acumulados). Lleva impermeable.`,
      });
    }
  }

  return avisos;
}

class WeatherNormalizer {
  /**
   * @param {object|object[]} payload Respuesta cruda de Open-Meteo.
   * @param {object} opciones
   * @param {number[]} opciones.latitudes
   * @param {number[]} opciones.longitudes
   * @param {string[]} opciones.fechasSolicitadas
   * @returns {object[]} ubicaciones normalizadas
   */
  normalizar(payload, opciones = {}) {
    if (payload === null || payload === undefined) {
      throw WeatherError.respuestaInvalida('Open-Meteo no devolvio datos.');
    }

    const ubicacionesCrudas = Array.isArray(payload) ? payload : [payload];

    if (ubicacionesCrudas.length === 0) {
      throw WeatherError.respuestaInvalida('Open-Meteo devolvio una lista vacia de ubicaciones.');
    }

    return ubicacionesCrudas.map((cruda, indice) =>
      this.normalizarUbicacion(cruda, {
        ...opciones,
        indice,
      })
    );
  }

  normalizarUbicacion(cruda, opciones = {}) {
    if (cruda === null || typeof cruda !== 'object') {
      throw WeatherError.respuestaInvalida('Open-Meteo devolvio una ubicacion invalida.');
    }

    const daily = cruda.daily && typeof cruda.daily === 'object' ? cruda.daily : {};
    const tiempos = Array.isArray(daily.time) ? daily.time : [];
    const fechasSolicitadas =
      Array.isArray(opciones.fechasSolicitadas) && opciones.fechasSolicitadas.length > 0
        ? opciones.fechasSolicitadas
        : tiempos;

    const indicesPorFecha = new Map();
    tiempos.forEach((fecha, indice) => {
      if (!indicesPorFecha.has(fecha)) {
        indicesPorFecha.set(fecha, indice);
      }
    });

    const dias = fechasSolicitadas.map((fecha) => {
      const indice = indicesPorFecha.get(fecha);

      if (indice === undefined) {
        return construirDiaVacio(fecha);
      }

      return construirDia(fecha, indice, daily);
    });

    const resumen = calcularResumen(dias);
    const avisos = calcularAvisos(resumen);

    const latitudSolicitada = Array.isArray(opciones.latitudes)
      ? opciones.latitudes[opciones.indice ?? 0]
      : null;
    const longitudSolicitada = Array.isArray(opciones.longitudes)
      ? opciones.longitudes[opciones.indice ?? 0]
      : null;

    return {
      latitude: numeroONull(cruda.latitude, 6) ?? latitudSolicitada ?? null,
      longitude: numeroONull(cruda.longitude, 6) ?? longitudSolicitada ?? null,
      timezone: cruda.timezone ?? opciones.zonaHoraria ?? null,
      timezoneAbbreviation: cruda.timezone_abbreviation ?? null,
      utcOffsetSeconds: cruda.utc_offset_seconds ?? null,
      elevation: numeroONull(cruda.elevation, 2),
      unidades: cruda.daily_units ?? null,
      daily: dias,
      resumen,
      avisos,
    };
  }
}

module.exports = WeatherNormalizer;
module.exports.numeroONull = numeroONull;
module.exports.calcularResumen = calcularResumen;
module.exports.calcularAvisos = calcularAvisos;
