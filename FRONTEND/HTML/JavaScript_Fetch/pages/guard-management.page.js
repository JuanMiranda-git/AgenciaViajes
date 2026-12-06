// Guardia del panel de gestion (Administrador). Se importa primero
// en cada controlador de Management_Dashboard: si el rol no
// corresponde, redirige antes de cualquier peticion con token.
import { requireRole } from '../core/session.js';
import { bindShell } from '../core/shell.js';

export const sesion = requireRole(['Administrador']);
if (sesion) bindShell();
