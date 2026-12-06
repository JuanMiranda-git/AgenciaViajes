// Recuperacion: POST /auth/recuperar. Siempre el mismo mensaje
// neutral, exista o no el correo.
import { prepararAcceso } from './acceso-comun.js';
import { bindActionForm, setFeedback } from '../core/bind.js';

const NEUTRAL = 'Si el correo está registrado, recibirás un enlace para restablecer la contraseña. Revisa también la carpeta de spam.';

if (prepararAcceso()) {
  const form = document.getElementById('form-recuperar');
  bindActionForm(form, (res) => {
    const feedback = form.querySelector('[data-role="feedback"]');
    const esValidacion = !res.ok && res.status === 400;
    if (!esValidacion) {
      form.dataset.state = 'success';
      setFeedback(feedback, 'exito', NEUTRAL);
      form.reset();
    }
  });
}
