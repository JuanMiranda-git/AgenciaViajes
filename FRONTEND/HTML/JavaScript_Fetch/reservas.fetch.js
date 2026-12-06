// ==========================================================
// reservas.fetch.js
// Reservas. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/reservas, acceso: reservas:crear */
export const crear = (body) =>
  request('/reservas', { method: 'POST', body });

/** GET /api/v1/reservas, acceso: reservas:ver */
export const listar = (query) =>
  request('/reservas', { query });

/** GET /api/v1/reservas/:id, acceso: reservas:ver */
export const obtener = (id) =>
  request('/reservas/:id', { params: { id } });

/** PATCH /api/v1/reservas/:id/confirmacion, acceso: reservas:cambiar_estado */
export const confirmar = (id, body) =>
  request('/reservas/:id/confirmacion', { method: 'PATCH', params: { id }, body });

/** PUT /api/v1/reservas/:id, acceso: reservas:editar */
export const actualizar = (id, body) =>
  request('/reservas/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/reservas/:id/cancelacion, acceso: reservas:cambiar_estado */
export const cancelar = (id, body) =>
  request('/reservas/:id/cancelacion', { method: 'PATCH', params: { id }, body });

/** GET /api/v1/reservas/:id/informe.pdf, acceso: reservas:ver */
export const descargarInforme = (id) =>
  request('/reservas/:id/informe.pdf', { params: { id }, responseType: 'blob', filename: `informe-reserva-${id}.pdf` });

/** POST /api/v1/reservas/:id/voucher/envio, acceso: reservas:ver */
export const enviarVoucher = (id, body) =>
  request('/reservas/:id/voucher/envio', { method: 'POST', params: { id }, body });
