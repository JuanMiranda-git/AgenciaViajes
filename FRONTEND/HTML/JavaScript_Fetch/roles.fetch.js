// ==========================================================
// roles.fetch.js
// Roles y modulos. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/roles, acceso: roles:crear */
export const crear = (body) =>
  request('/roles', { method: 'POST', body });

/** GET /api/v1/roles, acceso: roles:ver */
export const listar = (query) =>
  request('/roles', { query });

/** GET /api/v1/roles/:id, acceso: roles:ver */
export const obtener = (id) =>
  request('/roles/:id', { params: { id } });

/** PUT /api/v1/roles/:id, acceso: roles:editar */
export const actualizar = (id, body) =>
  request('/roles/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/roles/:id/estado, acceso: roles:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/roles/:id/estado', { method: 'PATCH', params: { id }, body });

/** POST /api/v1/roles/:id/modulos, acceso: roles:editar */
export const asignarModulo = (id, body) =>
  request('/roles/:id/modulos', { method: 'POST', params: { id }, body });

/** GET /api/v1/roles/:id/modulos, acceso: roles:ver */
export const listarModulos = (id) =>
  request('/roles/:id/modulos', { params: { id } });

/** DELETE /api/v1/roles/:id/modulos/:idModulo, acceso: roles:editar */
export const retirarModulo = (id, idModulo) =>
  request('/roles/:id/modulos/:idModulo', { method: 'DELETE', params: { id, idModulo } });
