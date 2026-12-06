// ==========================================================
// desempeno.fetch.js
// Desempeno. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/desempeno/retroalimentacion, acceso: desempeno:ver */
export const retroalimentacion = (query) =>
  request('/desempeno/retroalimentacion', { query });

/** POST /api/v1/desempeno/informes, acceso: desempeno:crear */
export const generarInforme = (body) =>
  request('/desempeno/informes', { method: 'POST', body });

/** GET /api/v1/desempeno/informes/:id, acceso: desempeno:ver */
export const obtenerInforme = (id, query) =>
  request('/desempeno/informes/:id', { params: { id }, query });

/** POST /api/v1/desempeno/informes/:id/envio, acceso: desempeno:ver */
export const enviarInforme = (id, body) =>
  request('/desempeno/informes/:id/envio', { method: 'POST', params: { id }, body });
