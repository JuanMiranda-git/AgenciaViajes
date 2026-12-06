// ==========================================================
// enviosNotificacion.fetch.js
// Envios de notificacion (listar y reenviar, hallazgo G10). Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/envios-notificacion, acceso: notificaciones:ver */
export const listar = (query) =>
  request('/envios-notificacion', { query });

/** POST /api/v1/envios-notificacion/:id/reenvio, acceso: notificaciones:editar */
export const reenviar = (id, body) =>
  request('/envios-notificacion/:id/reenvio', { method: 'POST', params: { id }, body });
