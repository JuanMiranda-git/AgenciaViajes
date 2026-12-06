// ==========================================================
// notificaciones.fetch.js
// Notificaciones (configuracion y plantillas). Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/notificaciones/configuracion, acceso: notificaciones:ver */
export const obtenerConfiguracion = () =>
  request('/notificaciones/configuracion');

/** PUT /api/v1/notificaciones/configuracion, acceso: notificaciones:editar */
export const actualizarConfiguracion = (body) =>
  request('/notificaciones/configuracion', { method: 'PUT', body });

/** GET /api/v1/notificaciones/plantillas, acceso: notificaciones:ver */
export const listarPlantillas = () =>
  request('/notificaciones/plantillas');

/** PUT /api/v1/notificaciones/plantillas/:tipo, acceso: notificaciones:editar */
export const actualizarPlantilla = (tipo, body) =>
  request('/notificaciones/plantillas/:tipo', { method: 'PUT', params: { tipo }, body });
