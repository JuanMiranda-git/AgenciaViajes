// ==========================================================
// reportes.fetch.js
// Reportes transversales. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/reportes/usuarios, acceso: usuarios:ver */
export const usuarios = (query) =>
  request('/reportes/usuarios', { query });

/** GET /api/v1/reportes/reservas, acceso: desempeno:ver */
export const reservas = (query) =>
  request('/reportes/reservas', { query });

/** GET /api/v1/reportes/proveedores, acceso: desempeno:ver */
export const proveedores = (query) =>
  request('/reportes/proveedores', { query });
