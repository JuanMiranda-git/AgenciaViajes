// PQR publica: invitados ven la invitacion a iniciar sesion; un
// cliente autenticado radica con POST /pqr (su id_cliente lo
// resuelve el backend desde el token).
import { bindShell } from '../core/shell.js';
import { getSession } from '../core/session.js';
import { bindActionForm } from '../core/bind.js';

bindShell();
const form = document.getElementById('form-pqr');
if (getSession() && form) bindActionForm(form);
