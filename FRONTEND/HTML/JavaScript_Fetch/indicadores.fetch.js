// ==========================================================
// indicadores.fetch.js
// Indicadores. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/indicadores, acceso: desempeno:ver */
export const obtener = (query) =>
  request('/indicadores', { query });
