// ==========================================================
// paquetes.fetch.js
// Paquetes turisticos. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/paquetes, acceso: /paquetes:crear */
export const crear = (body) =>
  request('/paquetes', { method: 'POST', body });

/** GET /api/v1/paquetes, acceso: /paquetes:ver */
export const listar = (query) =>
  request('/paquetes', { query });

/** GET /api/v1/paquetes/:id, acceso: /paquetes:ver */
export const obtener = (id) =>
  request('/paquetes/:id', { params: { id } });

/** PUT /api/v1/paquetes/:id, acceso: /paquetes:editar */
export const actualizar = (id, body) =>
  request('/paquetes/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/paquetes/:id/estado, acceso: /paquetes:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/paquetes/:id/estado', { method: 'PATCH', params: { id }, body });

/** POST /api/v1/paquetes/:id/servicios, acceso: /paquetes:editar */
export const asociarServicio = (id, body) =>
  request('/paquetes/:id/servicios', { method: 'POST', params: { id }, body });

/** DELETE /api/v1/paquetes/:id/servicios/:idServicio, acceso: /paquetes:editar */
export const eliminarServicio = (id, idServicio) =>
  request('/paquetes/:id/servicios/:idServicio', { method: 'DELETE', params: { id, idServicio } });

/** POST /api/v1/paquetes/:id/itinerarios, acceso: /paquetes:editar */
export const crearItinerario = (id, body) =>
  request('/paquetes/:id/itinerarios', { method: 'POST', params: { id }, body });

/** GET /api/v1/paquetes/:id/transportes, acceso: /paquetes:ver */
export const listarTransportes = (id) =>
  request('/paquetes/:id/transportes', { params: { id } });

/** POST /api/v1/paquetes/:id/transportes, acceso: /paquetes:editar */
export const programarTransporte = (id, body) =>
  request('/paquetes/:id/transportes', { method: 'POST', params: { id }, body });
