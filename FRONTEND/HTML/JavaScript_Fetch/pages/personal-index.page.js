// Panel personal, resumen: solo endpoints propios (/clientes/me/*).
import { sesion } from './guard-personal.page.js';
import { obtenerPropiasReservas, obtenerPropiosPqr } from '../clientes.fetch.js';
import { messageFor } from '../core/errors.js';
import { fillFields, fillTemplate } from '../core/bind.js';
import { formatNumber } from '../core/format.js';

const ABIERTAS = new Set(['radicada', 'en_tramite']);
const ACTIVAS = new Set(['pendiente', 'confirmada']);

function estado(region, res, filas) {
  if (!res.ok) {
    region.dataset.state = 'error';
    const t = region.querySelector('[data-role="estado-texto"]');
    if (t) t.textContent = messageFor(res);
    return false;
  }
  region.dataset.state = filas.length ? 'ready' : 'empty';
  return true;
}

function cifra(clave, valor) {
  const n = document.querySelector(`[data-cifra="${clave}"]`);
  if (n) n.textContent = valor === null ? '' : formatNumber(valor);
}

if (sesion) {
  const ultima = document.getElementById('ultima-reserva');
  const pqrRegion = document.getElementById('pqr-recientes');

  obtenerPropiasReservas().then((res) => {
    const reservas = res.ok && res.data && Array.isArray(res.data.reservas) ? res.data.reservas : [];
    cifra('reservas', res.ok ? reservas.length : null);
    cifra('activas', res.ok ? reservas.filter((r) => ACTIVAS.has(r.estado)).length : null);
    if (estado(ultima, res, reservas) && reservas.length) fillFields(ultima, reservas[0]);
  });

  obtenerPropiosPqr().then((res) => {
    const filas = res.ok && Array.isArray(res.data) ? res.data : [];
    cifra('pqr', res.ok ? filas.filter((p) => ABIERTAS.has(p.estado)).length : null);
    if (!estado(pqrRegion, res, filas)) return;
    const lista = pqrRegion.querySelector('[data-role="lista"]');
    const tpl = document.getElementById('tpl-pqr');
    lista.replaceChildren(...filas.slice(0, 3).map((p) => fillTemplate(tpl, p)));
  });
  document.getElementById('cifras').dataset.state = 'ready';
}
