// ==========================================================
// encuestas.fetch.js
// Encuestas. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/encuestas/pendientes, acceso: desempeno:ver */
export const listarPendientes = (query) =>
  request('/encuestas/pendientes', { query });

/** POST /api/v1/encuestas, acceso: AUTH */
export const crear = (body) =>
  request('/encuestas', { method: 'POST', body });

/** PATCH /api/v1/encuestas/:id/categoria, acceso: desempeno:editar */
export const categorizar = (id, body) =>
  request('/encuestas/:id/categoria', { method: 'PATCH', params: { id }, body });
