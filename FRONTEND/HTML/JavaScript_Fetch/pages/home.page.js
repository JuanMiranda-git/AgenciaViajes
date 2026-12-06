// Inicio: clima del destino (GET /api/weather) y proximas
// salidas (GET /catalogo/paquetes).
import { bindShell } from '../core/shell.js';
import { todayISO } from '../core/format.js';
import { loadWeather, bindWeatherRetry } from '../core/weather-view.js';
import { bindPackageIndex } from '../core/packages-view.js';
import { WEATHER_FORECAST_MAX_DAYS } from '../core/config.js';

bindShell();

// ---- clima ----
const form = document.getElementById('form-clima');
const tarjeta = document.getElementById('clima-tarjeta');
const desde = form.elements.namedItem('startDate');
const hasta = form.elements.namedItem('endDate');
desde.value = todayISO();
desde.min = todayISO();
hasta.min = todayISO();
desde.max = todayISO(WEATHER_FORECAST_MAX_DAYS - 1);

const consulta = () => ({
  destino: form.elements.namedItem('destino').value,
  startDate: desde.value,
  endDate: hasta.value || desde.value,
});

form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (!desde.value) {
    desde.setAttribute('aria-invalid', 'true');
    desde.focus();
    return;
  }
  desde.removeAttribute('aria-invalid');
  loadWeather(tarjeta, consulta());
});
desde.addEventListener('change', () => { hasta.min = desde.value || todayISO(); });
bindWeatherRetry(tarjeta, consulta);
loadWeather(tarjeta, consulta());

// ---- proximas salidas ----
const indice = bindPackageIndex(document.getElementById('paquetes-inicio'), { limit: 3 });
indice.cargar(1);
