// Reservar: catalogo (GET /catalogo/paquetes y /:id,
// /:id/disponibilidad), clima del destino en las fechas del
// paquete, y POST /reservas con el id_cliente propio (/clientes/me).
import { sesion } from './guard-personal.page.js';
import { listarPaquetes, obtenerPaquete, obtenerDisponibilidad } from '../catalogo.fetch.js';
import { obtenerPropio } from '../clientes.fetch.js';
import { crear as crearReserva } from '../reservas.fetch.js';
import { messageFor } from '../core/errors.js';
import { fillFields, setFeedback } from '../core/bind.js';
import { formatCurrency, formatNumber } from '../core/format.js';
import { loadWeather, bindWeatherRetry } from '../core/weather-view.js';

if (sesion) {
  const selector = document.getElementById('elegir-paquete');
  const region = document.getElementById('paquete-elegido');
  const tarjeta = document.getElementById('clima-reserva');
  const form = document.getElementById('form-reservar');
  const contenedor = form.querySelector('[data-role="pasajeros"]');
  const tpl = document.getElementById('tpl-pasajero');
  const feedback = form.querySelector('[data-role="feedback"]');
  const precio = document.querySelector('[data-role="precio"]');
  const totalPasajeros = document.querySelector('[data-role="total-pasajeros"]');
  let idCliente = null;
  let paquete = null;

  obtenerPropio().then((res) => { if (res.ok && res.data) idCliente = res.data.id_cliente; });

  listarPaquetes({ limit: 50 }).then((res) => {
    selector.replaceChildren();
    const vacia = document.createElement('option');
    vacia.value = '';
    vacia.textContent = res.ok ? 'Elige un paquete' : 'No se pudo cargar el catálogo';
    selector.append(vacia);
    for (const p of (res.ok && Array.isArray(res.data) ? res.data : [])) {
      const o = document.createElement('option');
      o.value = String(p.id_paquete);
      o.textContent = `${p.nombre}, ${p.destino_principal}`;
      selector.append(o);
    }
    const inicial = new URLSearchParams(location.search).get('id');
    if (inicial) { selector.value = inicial; elegir(); }
  });

  async function elegir() {
    const id = selector.value;
    paquete = null;
    if (!id) { region.dataset.state = 'idle'; precio.textContent = 'Sin elegir'; return; }
    region.dataset.state = 'loading';
    const res = await obtenerPaquete(id);
    if (!res.ok) {
      region.dataset.state = 'error';
      region.querySelector('[data-role="estado-texto"]').textContent = messageFor(res);
      return;
    }
    paquete = res.data;
    fillFields(region, paquete);
    precio.textContent = formatCurrency(paquete.precio_base);
    region.dataset.state = 'ready';
    obtenerDisponibilidad(id).then((d) => {
      const n = region.querySelector('[data-disponibilidad="cupos_disponibles"]');
      n.textContent = d.ok && d.data ? formatNumber(d.data.cupos_disponibles) : 'Sin dato';
    });
    loadWeather(tarjeta, consultaClima());
  }
  const consultaClima = () => ({ destino: paquete ? paquete.destino_principal : '', startDate: paquete ? paquete.fecha_inicio : '', endDate: paquete ? paquete.fecha_fin : '' });
  bindWeatherRetry(tarjeta, consultaClima);
  selector.addEventListener('change', elegir);

  function numerar() {
    const filas = contenedor.querySelectorAll('[data-pasajero]');
    filas.forEach((f, i) => { f.querySelector('[data-role="numero"]').textContent = String(i + 1); });
    totalPasajeros.textContent = String(filas.length);
  }
  form.querySelector('[data-action="agregar-pasajero"]').addEventListener('click', () => {
    contenedor.append(tpl.content.cloneNode(true));
    numerar();
    contenedor.lastElementChild.querySelector('input').focus();
  });
  form.querySelector('[data-action="quitar-pasajero"]').addEventListener('click', () => {
    const filas = contenedor.querySelectorAll('[data-pasajero]');
    if (filas.length > 1) filas[filas.length - 1].remove();
    numerar();
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!paquete) { setFeedback(feedback, 'error', 'Elige un paquete primero.'); selector.focus(); return; }
    if (!idCliente) { setFeedback(feedback, 'error', 'No pudimos leer tu ficha de cliente. Recarga la página.'); return; }
    const invalido = [...form.elements].find((c) => c.willValidate && !c.checkValidity());
    if (invalido) { setFeedback(feedback, 'error', 'Completa los datos obligatorios de cada pasajero.'); invalido.focus(); return; }
    const pasajeros = [...contenedor.querySelectorAll('[data-pasajero]')].map((f) => {
      const v = (n) => f.querySelector(`[name="p_${n}"]`).value.trim();
      const p = { nombre_completo: v('nombre_completo'), tipo_documento: v('tipo_documento'), numero_documento: v('numero_documento') };
      if (v('fecha_nacimiento')) p.fecha_nacimiento = v('fecha_nacimiento');
      if (v('telefono')) p.telefono = v('telefono');
      return p;
    });
    const boton = form.querySelector('[type="submit"]');
    boton.disabled = true;
    form.setAttribute('aria-busy', 'true');
    setFeedback(feedback, 'info', 'Creando la reserva…');
    const res = await crearReserva({
      id_cliente: idCliente,
      id_paquete: paquete.id_paquete,
      documentacion_completa: form.elements.namedItem('documentacion_completa').checked,
      pasajeros,
    });
    boton.disabled = false;
    form.removeAttribute('aria-busy');
    if (!res.ok) { setFeedback(feedback, 'error', messageFor(res)); return; }
    setFeedback(feedback, 'exito', `${res.mensaje || 'Reserva creada.'} Puedes verla en Mis reservas.`);
    form.reset();
    contenedor.querySelectorAll('[data-pasajero]').forEach((f, i) => { if (i > 0) f.remove(); });
    numerar();
  });
}
