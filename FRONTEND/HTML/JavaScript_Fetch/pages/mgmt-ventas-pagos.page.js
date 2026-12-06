// Panel de gestion: Ventas y pagos. Guardia de Administrador y enlace
// declarativo de listas y formularios (core/bind.js).
import { sesion } from './guard-management.page.js';
import { bindPage } from '../core/bind.js';

if (sesion) bindPage();
