// Inicio de sesion: POST /auth/login, guarda la sesion y redirige
// segun el rol. Un rol desconocido no se adivina.
import { prepararAcceso } from './acceso-comun.js';
import { bindActionForm, setFeedback } from '../core/bind.js';
import { saveSession, clearSession, dashboardFor } from '../core/session.js';

if (prepararAcceso()) {
  const form = document.getElementById('form-login');
  bindActionForm(form, (res) => {
    if (!res.ok || !res.data || !res.data.token) return;
    const { token, usuario } = res.data;
    const destino = dashboardFor(usuario && usuario.rol);
    const feedback = form.querySelector('[data-role="feedback"]');
    if (!destino) {
      clearSession();
      setFeedback(feedback, 'error', 'Tu cuenta tiene un rol sin panel asignado. Contacta al área ejecutiva.');
      return;
    }
    saveSession(token, usuario);
    const siguiente = new URLSearchParams(location.search).get('siguiente');
    const seguro = siguiente && siguiente.startsWith('/HTML/') && !siguiente.startsWith('//') ? siguiente : null;
    setFeedback(feedback, 'exito', 'Sesión iniciada. Abriendo tu panel…');
    location.assign(usuario.rol === 'Cliente' && seguro && seguro.startsWith('/HTML/Personal_Dashboard/') ? seguro : destino);
  });
}
