// Perfil del administrador: GET /usuarios/:id con el sub propio.
import { sesion } from './guard-management.page.js';
import { bindActionForm } from '../core/bind.js';

if (sesion) {
  const form = document.getElementById('form-perfil');
  form.elements.namedItem('id').value = String(sesion.payload.sub);
  bindActionForm(form);
  form.requestSubmit();
}
