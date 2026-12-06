// Laboratorio de clima: GET /api/weather por destino o por coordenadas.
import { sesion } from './guard-management.page.js';
import { bindPage } from '../core/bind.js';
import { todayISO } from '../core/format.js';
import { loadWeather, bindWeatherRetry } from '../core/weather-view.js';

if (sesion) {
  const form = document.getElementById('form-clima');
  const tarjeta = document.getElementById('clima-tarjeta');
  form.elements.namedItem('startDate').value = todayISO();
  const consulta = () => ({
    destino: form.elements.namedItem('destino').value,
    startDate: form.elements.namedItem('startDate').value,
    endDate: form.elements.namedItem('endDate').value || form.elements.namedItem('startDate').value,
    refresh: form.elements.namedItem('refresh').checked,
  });
  form.addEventListener('submit', (ev) => { ev.preventDefault(); loadWeather(tarjeta, consulta()); });
  bindWeatherRetry(tarjeta, consulta);
  loadWeather(tarjeta, consulta());
  bindPage();
}
