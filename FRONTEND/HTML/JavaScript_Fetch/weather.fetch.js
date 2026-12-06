// ==========================================================
// weather.fetch.js
// GET /api/weather (publico). Unica fuente de clima: las rutas
// anidadas /paquetes-turisticos/:id/weather e /itinerarios/:id/weather
// no estan montadas (seccion 8.6 del plan; 404 verificado).
//
// obtenerClimaDestino() resuelve el destino a coordenadas y
// devuelve un estado listo para la vista:
//   { state: 'ready' | 'unavailable' | 'unsupported' | 'error', ... }
// Cache en memoria por latitud,longitud,fechas con TTL de 10 min.
// ==========================================================

import { request } from './core/http.js';
import { WEATHER_CACHE_TTL_MS, DEFAULT_TIMEZONE } from './core/config.js';
import { findPlace } from './core/weather-places.js';
import { messageFor } from './core/errors.js';

const cache = new Map();
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Llamada directa al endpoint (usada por la consola de API). */
export const obtenerClima = (query) =>
  request('', { base: 'weather', auth: false, query });

/**
 * obtenerClimaDestino({ destino, startDate, endDate, refresh })
 * Si solo hay una fecha, se usa para ambos extremos.
 */
export async function obtenerClimaDestino({ destino, startDate, endDate, refresh = false }) {
  const lugar = findPlace(destino);
  if (!lugar) return { state: 'unsupported', destino };

  const inicio = startDate || endDate;
  const fin = endDate || startDate;
  if (!ISO.test(inicio || '') || !ISO.test(fin || '')) {
    return { state: 'error', message: 'Elige una fecha válida para consultar el clima.', lugar };
  }
  const desde = inicio <= fin ? inicio : fin;
  const hasta = inicio <= fin ? fin : inicio;

  const clave = `${lugar.latitude},${lugar.longitude},${desde},${hasta}`;
  const guardado = cache.get(clave);
  if (!refresh && guardado && Date.now() - guardado.t < WEATHER_CACHE_TTL_MS) return guardado.v;

  const res = await obtenerClima({
    latitude: lugar.latitude,
    longitude: lugar.longitude,
    timezone: lugar.timezone || DEFAULT_TIMEZONE,
    startDate: desde,
    endDate: hasta,
    refresh: refresh ? 'true' : undefined,
  });

  const atribucion = res.data && res.data.attribution ? res.data.attribution : null;
  let vista;

  if (!res.ok) {
    vista = { state: 'error', message: messageFor(res) || 'No pudimos cargar el clima. Intenta de nuevo.', lugar, attribution: atribucion };
  } else {
    const d = res.data || {};
    const disponibilidad = d.forecastAvailability || {};
    const dias = Array.isArray(d.daily) ? d.daily : [];
    if ((d.status === 'available' || d.status === 'partial') && dias.length) {
      vista = {
        state: 'ready',
        partial: d.status === 'partial',
        notice: d.notice || '',
        lugar,
        dia: dias[0],
        dias,
        desde,
        hasta,
        attribution: atribucion,
      };
    } else {
      vista = {
        state: 'unavailable',
        motivo: disponibilidad.motivo || null,
        notice: d.notice || res.mensaje || '',
        recommendedCheckDate: disponibilidad.recommendedCheckDate || null,
        availableEndDate: disponibilidad.availableEndDate || null,
        lugar,
        desde,
        hasta,
        attribution: atribucion,
      };
    }
  }

  if (vista.state !== 'error') cache.set(clave, { t: Date.now(), v: vista });
  return vista;
}
