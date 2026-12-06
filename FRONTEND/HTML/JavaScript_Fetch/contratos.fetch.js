// ==========================================================
// contratos.fetch.js
// Contratos. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/contratos, acceso: contratos:crear */
export const crear = (body) =>
  request('/contratos', { method: 'POST', body });

/** GET /api/v1/contratos, acceso: contratos:ver */
export const listar = (query) =>
  request('/contratos', { query });

/** GET /api/v1/contratos/por-vencer, acceso: contratos:ver */
export const porVencer = (query) =>
  request('/contratos/por-vencer', { query });

/** GET /api/v1/contratos/:id, acceso: contratos:ver */
export const obtener = (id) =>
  request('/contratos/:id', { params: { id } });

/** PUT /api/v1/contratos/:id, acceso: contratos:editar */
export const actualizar = (id, body) =>
  request('/contratos/:id', { method: 'PUT', params: { id }, body });

/** POST /api/v1/contratos/:id/otrosies, acceso: contratos:editar */
export const registrarOtrosi = (id, body) =>
  request('/contratos/:id/otrosies', { method: 'POST', params: { id }, body });
