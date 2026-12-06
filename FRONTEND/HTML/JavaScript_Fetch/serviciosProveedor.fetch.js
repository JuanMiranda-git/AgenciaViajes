// ==========================================================
// serviciosProveedor.fetch.js
// Servicios de proveedor (solo PUT y PATCH, hallazgo G9). Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** PUT /api/v1/servicios-proveedor/:id, acceso: proveedores:editar */
export const actualizar = (id, body) =>
  request('/servicios-proveedor/:id', { method: 'PUT', params: { id }, body });

/** PATCH /api/v1/servicios-proveedor/:id/estado, acceso: proveedores:cambiar_estado */
export const cambiarEstado = (id, body) =>
  request('/servicios-proveedor/:id/estado', { method: 'PATCH', params: { id }, body });
