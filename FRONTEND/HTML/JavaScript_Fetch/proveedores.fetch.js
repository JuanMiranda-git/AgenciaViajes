// ==========================================================
// proveedores.fetch.js
// Proveedores. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/proveedores, acceso: proveedores:crear */
export const crear = (body) =>
  request('/proveedores', { method: 'POST', body });

/** GET /api/v1/proveedores, acceso: proveedores:ver */
export const listar = (query) =>
  request('/proveedores', { query });

/** GET /api/v1/proveedores/:id, acceso: proveedores:ver */
export const obtener = (id) =>
  request('/proveedores/:id', { params: { id } });

/** PUT /api/v1/proveedores/:id, acceso: proveedores:editar */
export const actualizar = (id, body) =>
  request('/proveedores/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/proveedores/:id/estado, acceso: proveedores:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/proveedores/:id/estado', { method: 'PATCH', params: { id }, body });

/** GET /api/v1/proveedores/:id/servicios, acceso: proveedores:ver */
export const listarServicios = (id) =>
  request('/proveedores/:id/servicios', { params: { id } });

/** POST /api/v1/proveedores/:id/servicios, acceso: proveedores:crear */
export const crearServicio = (id, body) =>
  request('/proveedores/:id/servicios', { method: 'POST', params: { id }, body });
