// Panel de agente: solo lectura. Guardia de rol y enlace
// declarativo de listas y consultas (core/bind.js).
import { sesion } from './guard-worker.page.js';
import { bindPage } from '../core/bind.js';

if (sesion) bindPage();
