// ==========================================================
// catalogo.fetch.js
// Catalogo publico (sin token). Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/catalogo/paquetes, acceso: PUBLIC */
export const listarPaquetes = (query) =>
  request('/catalogo/paquetes', { query, auth: false });

/** GET /api/v1/catalogo/paquetes/:id, acceso: PUBLIC */
export const obtenerPaquete = (id) =>
  request('/catalogo/paquetes/:id', { params: { id }, auth: false });

/** GET /api/v1/catalogo/paquetes/:id/disponibilidad, acceso: PUBLIC */
export const obtenerDisponibilidad = (id) =>
  request('/catalogo/paquetes/:id/disponibilidad', { params: { id }, auth: false });
