// ==========================================================
// clientes.fetch.js
// Clientes (CRM y datos propios /me). Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/clientes/me, acceso: AUTH */
export const obtenerPropio = () =>
  request('/clientes/me');

/** PUT /api/v1/clientes/me, acceso: AUTH */
export const actualizarPropio = (body) =>
  request('/clientes/me', { method: 'PUT', body });

/** GET /api/v1/clientes/me/reservas, acceso: AUTH */
export const obtenerPropiasReservas = () =>
  request('/clientes/me/reservas');

/** GET /api/v1/clientes/me/pqr, acceso: AUTH */
export const obtenerPropiosPqr = () =>
  request('/clientes/me/pqr');

/** POST /api/v1/clientes, acceso: clientes:crear */
export const crear = (body) =>
  request('/clientes', { method: 'POST', body });

/** GET /api/v1/clientes, acceso: clientes:ver */
export const listar = (query) =>
  request('/clientes', { query });

/** GET /api/v1/clientes/:id, acceso: clientes:ver */
export const obtener = (id) =>
  request('/clientes/:id', { params: { id } });

/** PUT /api/v1/clientes/:id, acceso: clientes:editar */
export const actualizar = (id, body) =>
  request('/clientes/:id', { method: 'PUT', params: { id }, body });

/** GET /api/v1/clientes/:id/historial, acceso: clientes:ver */
export const historial = (id) =>
  request('/clientes/:id/historial', { params: { id } });

/** POST /api/v1/clientes/:id/interacciones, acceso: clientes:editar */
export const registrarInteraccion = (id, body) =>
  request('/clientes/:id/interacciones', { method: 'POST', params: { id }, body });

/** PUT /api/v1/clientes/:id/categorias, acceso: clientes:editar */
export const setCategorias = (id, body) =>
  request('/clientes/:id/categorias', { method: 'PUT', params: { id }, body });
