// ==========================================================
// transportes.fetch.js
// Transportes. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/transportes, acceso: transportes:crear */
export const crear = (body) =>
  request('/transportes', { method: 'POST', body });

/** GET /api/v1/transportes, acceso: transportes:ver */
export const listar = (query) =>
  request('/transportes', { query });

/** GET /api/v1/transportes/:id, acceso: transportes:ver */
export const obtener = (id) =>
  request('/transportes/:id', { params: { id } });

/** PUT /api/v1/transportes/:id, acceso: transportes:editar */
export const actualizar = (id, body) =>
  request('/transportes/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/transportes/:id/estado, acceso: transportes:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/transportes/:id/estado', { method: 'PATCH', params: { id }, body });
