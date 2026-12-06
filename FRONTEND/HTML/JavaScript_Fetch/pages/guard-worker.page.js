// Guardia del panel de trabajo (Agente de viajes). Solo lectura.
import { requireRole } from '../core/session.js';
import { bindShell } from '../core/shell.js';

export const sesion = requireRole(['Agente de viajes']);
if (sesion) bindShell();
