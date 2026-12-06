// ==========================================================
// clienteCategorias.fetch.js
// /api/v1/cliente-categorias: llave compuesta (idCliente, idCategoria).
// Sin token en el backend (hallazgo G4); solo panel de administracion.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/cliente-categorias  body { idCliente, idCategoria } */
export const crear = (body) =>
  request('/cliente-categorias', { method: 'POST', body });

/** GET /api/v1/cliente-categorias */
export const listar = (query) =>
  request('/cliente-categorias', { query });

/** GET /api/v1/cliente-categorias/:idCliente/:idCategoria */
export const obtener = (idCliente, idCategoria) =>
  request('/cliente-categorias/:idCliente/:idCategoria', { params: { idCliente, idCategoria } });

/** DELETE /api/v1/cliente-categorias/:idCliente/:idCategoria */
export const eliminar = (idCliente, idCategoria) =>
  request('/cliente-categorias/:idCliente/:idCategoria', { method: 'DELETE', params: { idCliente, idCategoria } });
