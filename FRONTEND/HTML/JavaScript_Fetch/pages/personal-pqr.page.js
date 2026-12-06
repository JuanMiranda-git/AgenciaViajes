// Mis PQR: GET /clientes/me/pqr y POST /pqr (el backend toma el
// id_cliente del token).
import { sesion } from './guard-personal.page.js';
import { bindPage } from '../core/bind.js';

if (sesion) bindPage();
