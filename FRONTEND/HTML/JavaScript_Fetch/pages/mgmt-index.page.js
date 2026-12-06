// Panel de gestion, resumen: indicadores, reservas, PQR,
// bitacora y contratos por vencer. Datos reales, sin cifras fijas.
import { sesion } from './guard-management.page.js';
import { bindPage } from '../core/bind.js';

if (sesion) bindPage();
