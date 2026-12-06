// ==========================================================
// actividades.fetch.js
// Actividades de itinerario (solo PUT y DELETE, hallazgo G8). Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** PUT /api/v1/actividades-itinerario/:id, acceso: /itinerarios:editar */
export const actualizar = (id, body) =>
  request('/actividades-itinerario/:id', { method: 'PUT', params: { id }, body });

/** DELETE /api/v1/actividades-itinerario/:id, acceso: /itinerarios:editar */
export const eliminar = (id) =>
  request('/actividades-itinerario/:id', { method: 'DELETE', params: { id } });
