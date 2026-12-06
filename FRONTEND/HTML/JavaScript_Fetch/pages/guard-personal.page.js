// Guardia del panel personal (Cliente).
import { requireRole } from '../core/session.js';
import { bindShell } from '../core/shell.js';

export const sesion = requireRole(['Cliente']);
if (sesion) bindShell();
