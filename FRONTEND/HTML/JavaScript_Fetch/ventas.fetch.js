// ==========================================================
// ventas.fetch.js
// Ventas. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/ventas, acceso: ventas:crear */
export const crear = (body) =>
  request('/ventas', { method: 'POST', body });

/** GET /api/v1/ventas, acceso: ventas:ver */
export const listar = (query) =>
  request('/ventas', { query });

/** GET /api/v1/ventas/:id, acceso: ventas:ver */
export const obtener = (id) =>
  request('/ventas/:id', { params: { id } });

/** POST /api/v1/ventas/:id/pagos, acceso: ventas:crear */
export const registrarPago = (id, body) =>
  request('/ventas/:id/pagos', { method: 'POST', params: { id }, body });

/** PATCH /api/v1/ventas/:id/anulacion, acceso: ventas:cambiar_estado */
export const anular = (id, body) =>
  request('/ventas/:id/anulacion', { method: 'PATCH', params: { id }, body });

/** GET /api/v1/ventas/:id/comprobante.pdf, acceso: ventas:ver */
export const descargarComprobante = (id) =>
  request('/ventas/:id/comprobante.pdf', { params: { id }, responseType: 'blob', filename: `comprobante-venta-${id}.pdf` });
