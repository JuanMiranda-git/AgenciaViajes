// Encuestas: el cliente califica sus propias reservas (POST
// /encuestas). /encuestas/pendientes lista encuestas de todos los
// clientes sin categorizar, asi que no se usa aqui (G12).
import { sesion } from './guard-personal.page.js';
import { bindPage, setFeedback } from '../core/bind.js';
import { obtenerPropio, obtenerPropiasReservas } from '../clientes.fetch.js';

if (sesion) {
  const form = document.getElementById('form-encuesta');
  const feedback = form.querySelector('[data-role="feedback"]');
  let ids = new Set();
  obtenerPropio().then((res) => {
    if (res.ok && res.data) form.elements.namedItem('id_cliente').value = res.data.id_cliente;
    else setFeedback(feedback, 'error', 'No pudimos leer tu ficha de cliente. Recarga la página.');
  });
  obtenerPropiasReservas().then((res) => {
    ids = new Set(res.ok && res.data && Array.isArray(res.data.reservas) ? res.data.reservas.map((r) => String(r.id_reserva)) : []);
  });
  form.addEventListener('submit', (ev) => {
    if (!ids.has(String(form.elements.namedItem('id_reserva').value))) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      setFeedback(feedback, 'error', 'Elige una de tus reservas.');
    }
  }, { capture: true });
  bindPage();
}
