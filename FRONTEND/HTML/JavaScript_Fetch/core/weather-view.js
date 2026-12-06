// ==========================================================
// core/weather-view.js
// Pinta el resultado de obtenerClimaDestino() en una tarjeta
// .m-clima. Solo escribe texto y los atributos data-state y
// data-weather; el CSS decide la escena y los bloques visibles.
// ==========================================================

import { obtenerClimaDestino } from '../weather.fetch.js';
import { formatLongDate, formatDate, formatNumber } from './format.js';
import { fillTemplate } from './bind.js';

const CATEGORIAS = new Set(['despejado', 'nublado', 'niebla', 'llovizna', 'lluvia', 'nieve', 'tormenta']);
const AVISOS = { precaucion: 'Precaución para actividades al aire libre.', alerta: 'Alerta: considera planes bajo techo.' };

function grados(v) {
  return v === null || v === undefined ? '' : `${formatNumber(Math.round(Number(v)))}\u202F°C`;
}

function texto(tarjeta, clave, valor) {
  const nodo = tarjeta.querySelector(`[data-clima="${clave}"]`);
  if (nodo) nodo.textContent = valor ?? '';
}

function atribucion(tarjeta, vista) {
  const a = vista.attribution;
  texto(tarjeta, 'atribucion', a ? `Datos: ${a.provider}, licencia ${a.license}.` : '');
}

export function renderWeather(tarjeta, vista) {
  tarjeta.dataset.state = vista.state;
  tarjeta.setAttribute('aria-busy', 'false');
  atribucion(tarjeta, vista);

  if (vista.state === 'ready') {
    const d = vista.dia;
    tarjeta.dataset.weather = CATEGORIAS.has(d.category) ? d.category : 'desconocida';
    texto(tarjeta, 'lugar', vista.lugar.nombre);
    texto(tarjeta, 'fecha', formatLongDate(d.date));
    texto(tarjeta, 'max', grados(d.temperatureMax));
    texto(tarjeta, 'min', d.temperatureMin === null || d.temperatureMin === undefined ? '' : `mínima ${grados(d.temperatureMin)}`);
    texto(tarjeta, 'condicion', d.condition || 'Condición sin clasificar');
    texto(tarjeta, 'nota', d.travelNote || '');
    texto(tarjeta, 'aviso', [AVISOS[d.advisory], vista.partial ? vista.notice : ''].filter(Boolean).join(' '));
    texto(tarjeta, 'probabilidad', d.precipitationProbabilityMax === null || d.precipitationProbabilityMax === undefined ? 'Sin dato' : `${d.precipitationProbabilityMax} %`);
    texto(tarjeta, 'precipitacion', d.precipitationSum === null || d.precipitationSum === undefined ? 'Sin dato' : `${formatNumber(d.precipitationSum)} mm`);
    texto(tarjeta, 'viento', d.windSpeedMax === null || d.windSpeedMax === undefined ? 'Sin dato' : `${formatNumber(Math.round(d.windSpeedMax))} km/h`);

    const lista = tarjeta.querySelector('[data-clima="dias"]');
    const tpl = tarjeta.querySelector('template[data-clima="dia"]');
    if (lista && tpl) {
      lista.replaceChildren();
      for (const dia of vista.dias.slice(1)) {
        lista.append(fillTemplate(tpl, {
          fecha: formatDate(dia.date),
          rango: `${grados(dia.temperatureMax)} / ${grados(dia.temperatureMin)}`,
          condicion: dia.condition || '',
        }));
      }
    }
    return;
  }

  tarjeta.dataset.weather = 'desconocida';
  if (vista.state === 'unavailable') {
    texto(tarjeta, 'motivo', vista.motivo === 'lejano'
      ? 'Las fechas están más allá de los 16 días que cubre el pronóstico.'
      : (vista.notice || 'El servicio no tiene datos para ese rango.'));
    texto(tarjeta, 'recomendada', vista.recommendedCheckDate
      ? `Vuelve a consultarlo a partir del ${formatLongDate(vista.recommendedCheckDate)}.`
      : '');
  } else if (vista.state === 'error') {
    texto(tarjeta, 'error', vista.message || '');
  }
}

/**
 * Consulta y pinta. Devuelve la vista para quien la necesite.
 */
export async function loadWeather(tarjeta, consulta) {
  tarjeta.dataset.state = 'loading';
  tarjeta.setAttribute('aria-busy', 'true');
  const vista = await obtenerClimaDestino(consulta);
  renderWeather(tarjeta, vista);
  return vista;
}

/** Enlaza el boton Reintentar de la tarjeta con la ultima consulta. */
export function bindWeatherRetry(tarjeta, obtenerConsulta) {
  tarjeta.querySelectorAll('[data-action="clima-reintentar"]').forEach((boton) => {
    boton.addEventListener('click', () => loadWeather(tarjeta, { ...obtenerConsulta(), refresh: true }));
  });
}
