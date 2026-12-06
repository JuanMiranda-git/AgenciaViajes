// ==========================================================
// alertasContrato.fetch.js
// Recurso CRUD generico /alertas-contrato (sin token en el backend, hallazgo G4).
// Cuerpo en camelCase. Uso exclusivo del panel de administracion.
// ==========================================================

import { createCrudClient } from './core/crud.js';

const cliente = createCrudClient('/alertas-contrato');

export const { listar, obtener, crear, actualizar, eliminar } = cliente;
