// Catalogo: filtros por destino, tipo, rango de fechas y precio
// maximo sobre GET /catalogo/paquetes, con paginacion.
import { bindShell } from '../core/shell.js';
import { bindPackageIndex } from '../core/packages-view.js';
import { PAGE_LIMITS } from '../core/config.js';
import { formatNumber } from '../core/format.js';

bindShell();

const filtros = document.getElementById('filtros-catalogo');
const resumen = document.querySelector('[data-role="resumen"]');
const params = new URLSearchParams(location.search);

// Los filtros viven tambien en la URL para poder compartir la busqueda.
for (const nombre of ['destino', 'tipo', 'desde', 'hasta', 'precioMax']) {
  const control = filtros.elements.namedItem(nombre);
  if (control && params.has(nombre)) control.value = params.get(nombre);
}

function consulta() {
  const q = {};
  for (const control of filtros.elements) {
    if (control.name && control.value.trim() !== '') q[control.name] = control.value.trim();
  }
  return q;
}

const indice = bindPackageIndex(document.getElementById('paquetes-catalogo'), {
  limit: PAGE_LIMITS.catalogo,
  consulta,
  alCargar(info) {
    if (!info) { resumen.textContent = 'No se pudo cargar el catálogo.'; return; }
    const filtrado = Object.keys(consulta()).length > 0;
    resumen.textContent = info.total === 1
      ? `1 paquete${filtrado ? ' coincide con tu búsqueda' : ' publicado'}.`
      : `${formatNumber(info.total)} paquetes${filtrado ? ' coinciden con tu búsqueda' : ' publicados'}.`;
  },
});

filtros.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const q = new URLSearchParams(consulta());
  history.replaceState(null, '', q.toString() ? `?${q}` : location.pathname);
  indice.cargar(1);
});

indice.cargar(1);
