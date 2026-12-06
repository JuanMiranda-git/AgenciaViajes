// ==========================================================
// core/crud.js
// Fabrica de clientes para los 16 routers CRUD genericos del
// backend (POST, GET, GET/:id, PUT/:id, DELETE/:id).
// Estos routers no exigen token en el backend (hallazgo G4);
// la interfaz los usa solo desde el panel de administracion.
// Su cuerpo usa camelCase y su sobre es { success, message, data }.
// ==========================================================

import { request } from './http.js';

export function createCrudClient(basePath) {
  return {
    listar: (query) => request(basePath, { query }),
    obtener: (id) => request(`${basePath}/:id`, { params: { id } }),
    crear: (body) => request(basePath, { method: 'POST', body }),
    actualizar: (id, body) => request(`${basePath}/:id`, { method: 'PUT', params: { id }, body }),
    eliminar: (id) => request(`${basePath}/:id`, { method: 'DELETE', params: { id } }),
  };
}
