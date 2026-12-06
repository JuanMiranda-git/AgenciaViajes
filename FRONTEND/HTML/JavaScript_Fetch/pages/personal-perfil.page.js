// Mi perfil: GET y PUT /clientes/me (nunca /clientes/:id).
import { sesion } from './guard-personal.page.js';
import { obtenerPropio } from '../clientes.fetch.js';
import { messageFor } from '../core/errors.js';
import { bindActionForm, fillForm, fillFields } from '../core/bind.js';

if (sesion) {
  const region = document.getElementById('perfil');
  const form = document.getElementById('form-perfil');
  const pintar = (datos) => { fillForm(form, datos); fillFields(region, datos); };

  async function cargar() {
    region.dataset.state = 'loading';
    const res = await obtenerPropio();
    if (!res.ok) {
      region.dataset.state = 'error';
      region.querySelector('[data-role="estado-texto"]').textContent = messageFor(res);
      return;
    }
    pintar(res.data);
    region.dataset.state = 'ready';
  }
  region.querySelector('[data-action="reintentar"]').addEventListener('click', cargar);
  bindActionForm(form, (res) => { if (res.ok && res.data) pintar(res.data); });
  cargar();
}
