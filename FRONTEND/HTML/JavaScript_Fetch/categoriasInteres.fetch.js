// ==========================================================
// categoriasInteres.fetch.js
// Categorias de interes. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** GET /api/v1/categorias-interes, acceso: clientes:ver */
export const listar = () =>
  request('/categorias-interes');

/** POST /api/v1/categorias-interes, acceso: clientes:crear */
export const crear = (body) =>
  request('/categorias-interes', { method: 'POST', body });
