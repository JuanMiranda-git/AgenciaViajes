// Restablecer: lee ?token= y envia POST /auth/restablecer.
import { prepararAcceso } from './acceso-comun.js';
import { bindActionForm, setFeedback } from '../core/bind.js';

if (prepararAcceso({ redirigir: false })) {
  const form = document.getElementById('form-restablecer');
  const token = new URLSearchParams(location.search).get('token') || '';
  form.elements.namedItem('token').value = token;
  const feedback = form.querySelector('[data-role="feedback"]');
  if (!token) {
    setFeedback(feedback, 'error', 'El enlace no trae el código de recuperación. Pide un enlace nuevo.');
    form.querySelector('[type="submit"]').disabled = true;
  }
  bindActionForm(form, (res) => {
    if (!res.ok) return;
    form.reset();
    form.querySelectorAll('input, button').forEach((c) => { c.disabled = true; });
    setFeedback(feedback, 'exito', 'Contraseña actualizada. Ya puedes iniciar sesión.');
    document.querySelector('[data-role="exito-restablecer"]').hidden = false;
  });
}
