// Mis reservas: lista de GET /clientes/me/reservas. Las acciones
// (informe PDF, cancelacion) solo se envian para IDs de esa lista.
import { sesion } from './guard-personal.page.js';
import { bindPage, setFeedback } from '../core/bind.js';
import { obtenerPropiasReservas } from '../clientes.fetch.js';

let propias = null;
async function idsPropios() {
  if (!propias) {
    const res = await obtenerPropiasReservas();
    propias = new Set(res.ok && res.data && Array.isArray(res.data.reservas) ? res.data.reservas.map((r) => String(r.id_reserva)) : []);
  }
  return propias;
}

if (sesion) {
  for (const id of ['form-informe', 'form-cancelar']) {
    const form = document.getElementById(id);
    form.addEventListener('submit', async (ev) => {
      if (form.dataset.verificado === 'si') { delete form.dataset.verificado; return; }
      ev.preventDefault();
      ev.stopImmediatePropagation();
      const valor = form.elements.namedItem('id').value;
      const ids = await idsPropios();
      if (!ids.has(String(valor))) {
        setFeedback(form.querySelector('[data-role="feedback"]'), 'error', 'Esa reserva no aparece en tu lista.');
        return;
      }
      form.dataset.verificado = 'si';
      form.requestSubmit();
    }, { capture: true });
  }
  bindPage();
  document.getElementById('form-cancelar').addEventListener('submit', () => { propias = null; });
}
