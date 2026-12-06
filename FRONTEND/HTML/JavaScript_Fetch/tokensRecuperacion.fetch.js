// ==========================================================
// tokensRecuperacion.fetch.js
// Recurso CRUD generico /tokens-recuperacion (sin token en el backend, hallazgo G4).
// Cuerpo en camelCase. Uso exclusivo del panel de administracion.
// ==========================================================

import { createCrudClient } from './core/crud.js';

const cliente = createCrudClient('/tokens-recuperacion');

export const { listar, obtener, crear, actualizar, eliminar } = cliente;
