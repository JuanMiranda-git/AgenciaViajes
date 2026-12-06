// Registro de cliente: POST /auth/registro, guarda la sesion y
// abre el Panel personal.
import { prepararAcceso } from './acceso-comun.js';
import { bindActionForm, setFeedback } from '../core/bind.js';
import { saveSession, dashboardFor } from '../core/session.js';

if (prepararAcceso()) {
  const form = document.getElementById('form-registro');
  bindActionForm(form, (res) => {
    if (!res.ok || !res.data || !res.data.token) return;
    saveSession(res.data.token, res.data.usuario);
    setFeedback(form.querySelector('[data-role="feedback"]'), 'exito', 'Cuenta creada. Abriendo tu panel…');
    location.assign(dashboardFor(res.data.usuario.rol) || '/HTML/Personal_Dashboard/index.html');
  });
}
