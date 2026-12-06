// Detalle del paquete: GET /catalogo/paquetes/:id, su
// disponibilidad y el clima de las fechas del viaje.
import { bindShell } from '../core/shell.js';
import { obtenerPaquete, obtenerDisponibilidad } from '../catalogo.fetch.js';
import { messageFor } from '../core/errors.js';
import { fillFields, fillTemplate } from '../core/bind.js';
import { formatNumber } from '../core/format.js';
import { loadWeather, bindWeatherRetry } from '../core/weather-view.js';

bindShell();

const region = document.getElementById('detalle');
const cabeza = document.getElementById('detalle-cabeza');
const estadoTexto = region.querySelector('[data-role="estado-texto"]');
// La cabecera repite el estado de la region para sus vistas propias.
const estado = (v) => { region.dataset.state = v; cabeza.dataset.state = v; };
const id = new URLSearchParams(location.search).get('id');

function lista(nombre, filas, tplId) {
  const destino = region.querySelector(`[data-role="${nombre}"]`);
  const vacio = region.querySelector(`[data-role="${nombre}-vacio"]`);
  const tpl = document.getElementById(tplId);
  destino.replaceChildren();
  for (const fila of filas) destino.append(fillTemplate(tpl, fila));
  vacio.hidden = filas.length > 0;
  destino.hidden = filas.length === 0;
}

async function cargar() {
  if (!id || !/^\d+$/.test(id)) {
    estado('error');
    estadoTexto.textContent = 'El enlace no indica qué paquete mostrar.';
    return;
  }
  estado('loading');
  const res = await obtenerPaquete(id);
  if (!res.ok) {
    estado('error');
    estadoTexto.textContent = messageFor(res);
    return;
  }
  const p = res.data;
  document.title = `${p.nombre} | Tours Out Here`;
  fillFields(region, p);
  lista('servicios', Array.isArray(p.servicios) ? p.servicios : [], 'tpl-servicio');
  lista('itinerarios', Array.isArray(p.itinerarios) ? p.itinerarios : [], 'tpl-itinerario');
  region.querySelectorAll('[data-enlace-reserva]').forEach((a) => {
    const reservar = `/HTML/Personal_Dashboard/reservar.html?id=${encodeURIComponent(p.id_paquete)}`;
    a.href = a.closest('[data-solo="invitado"]') ? `/HTML/Login/login.html?siguiente=${encodeURIComponent(reservar)}` : reservar;
  });
  estado('ready');

  obtenerDisponibilidad(id).then((d) => {
    const datos = d.ok && d.data ? d.data : {};
    region.querySelectorAll('[data-disponibilidad]').forEach((n) => {
      const v = datos[n.dataset.disponibilidad];
      n.textContent = v === undefined || v === null ? 'Sin dato' : formatNumber(v);
    });
  });

  const tarjeta = document.getElementById('clima-paquete');
  const consulta = () => ({ destino: p.destino_principal || p.nombre_destino, startDate: p.fecha_inicio, endDate: p.fecha_fin });
  bindWeatherRetry(tarjeta, consulta);
  loadWeather(tarjeta, consulta());
}

cargar();
