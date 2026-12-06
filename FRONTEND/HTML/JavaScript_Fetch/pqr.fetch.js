// ==========================================================
// pqr.fetch.js
// PQR. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/pqr, acceso: AUTH */
export const crear = (body) =>
  request('/pqr', { method: 'POST', body });

/** GET /api/v1/pqr, acceso: pqr:ver */
export const listar = (query) =>
  request('/pqr', { query });

/** PATCH /api/v1/pqr/:id/respuesta, acceso: pqr:editar */
export const responder = (id, body) =>
  request('/pqr/:id/respuesta', { method: 'PATCH', params: { id }, body });

/** PATCH /api/v1/pqr/:id/cierre, acceso: pqr:editar */
export const cerrar = (id, body) =>
  request('/pqr/:id/cierre', { method: 'PATCH', params: { id }, body });
