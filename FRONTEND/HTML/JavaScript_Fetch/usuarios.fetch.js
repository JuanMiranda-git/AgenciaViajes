// ==========================================================
// usuarios.fetch.js
// Usuarios. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/usuarios, acceso: usuarios:crear */
export const crear = (body) =>
  request('/usuarios', { method: 'POST', body });

/** GET /api/v1/usuarios, acceso: usuarios:ver */
export const listar = (query) =>
  request('/usuarios', { query });

/** GET /api/v1/usuarios/:id, acceso: usuarios:ver */
export const obtener = (id) =>
  request('/usuarios/:id', { params: { id } });

/** PUT /api/v1/usuarios/:id, acceso: usuarios:editar */
export const actualizar = (id, body) =>
  request('/usuarios/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/usuarios/:id/estado, acceso: usuarios:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/usuarios/:id/estado', { method: 'PATCH', params: { id }, body });
