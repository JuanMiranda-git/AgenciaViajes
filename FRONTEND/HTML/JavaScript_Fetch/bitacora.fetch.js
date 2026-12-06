// ==========================================================
// bitacora.fetch.js
// Recurso CRUD generico /bitacora (sin token en el backend, hallazgo G4).
// Cuerpo en camelCase. Uso exclusivo del panel de administracion.
// ==========================================================

import { createCrudClient } from './core/crud.js';

const cliente = createCrudClient('/bitacora');

export const { listar, obtener, crear, actualizar, eliminar } = cliente;
