// ==========================================================
// itinerarios.fetch.js
// Itinerarios. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/itinerarios, acceso: /itinerarios:ver */
export const listar = (query) =>
  request('/itinerarios', { query });

/** GET /api/v1/itinerarios/:id, acceso: /itinerarios:ver */
export const obtener = (id) =>
  request('/itinerarios/:id', { params: { id } });

/** PUT /api/v1/itinerarios/:id, acceso: /itinerarios:editar */
export const actualizar = (id, body) =>
  request('/itinerarios/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/itinerarios/:id/estado, acceso: /itinerarios:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/itinerarios/:id/estado', { method: 'PATCH', params: { id }, body });

/** POST /api/v1/itinerarios/:id/actividades, acceso: /itinerarios:editar */
export const agregarActividad = (id, body) =>
  request('/itinerarios/:id/actividades', { method: 'POST', params: { id }, body });
