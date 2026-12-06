// ==========================================================
// core/packages-view.js
// Indice publico de paquetes (.o-paquetes): estados, filas desde
// <template id="tpl-paquete"> y paginacion. Datos de
// GET /catalogo/paquetes; nada inventado.
// ==========================================================

import { listarPaquetes } from '../catalogo.fetch.js';
import { messageFor } from './errors.js';
import { pageInfo } from './pagination.js';
import { fillTemplate } from './bind.js';

export const DETALLE_URL = '/HTML/Main/paquete-detalle.html';

export function bindPackageIndex(region, { limit = 12, consulta = () => ({}), alCargar } = {}) {
  const lista = region.querySelector('[data-role="lista"]');
  const tpl = region.querySelector('#tpl-paquete');
  const estadoTexto = region.querySelector('[data-role="estado-texto"]');
  let pagina = 1;

  async function cargar(nuevaPagina = pagina) {
    pagina = nuevaPagina;
    region.dataset.state = 'loading';
    region.setAttribute('aria-busy', 'true');
    const res = await listarPaquetes({ ...consulta(), page: pagina, limit });
    region.removeAttribute('aria-busy');
    if (!res.ok) {
      region.dataset.state = 'error';
      if (estadoTexto) estadoTexto.textContent = messageFor(res);
      if (alCargar) alCargar(null, res);
      return;
    }
    const filas = Array.isArray(res.data) ? res.data : [];
    lista.replaceChildren();
    for (const p of filas) {
      lista.append(fillTemplate(tpl, p, { enlace: `${DETALLE_URL}?id=${encodeURIComponent(p.id_paquete)}` }));
    }
    const info = pageInfo(res.meta, filas.length);
    const pag = region.querySelector('[data-role="paginacion"]');
    if (pag) {
      pag.hidden = info.totalPaginas <= 1;
      const texto = pag.querySelector('[data-role="pagina-actual"]');
      if (texto) texto.textContent = `Página ${info.pagina} de ${info.totalPaginas}`;
      pag.querySelector('[data-page="prev"]').disabled = !info.anterior;
      pag.querySelector('[data-page="next"]').disabled = !info.siguiente;
    }
    region.dataset.state = filas.length ? 'ready' : 'empty';
    if (alCargar) alCargar(info, res);
  }

  region.querySelectorAll('[data-page]').forEach((boton) => {
    boton.addEventListener('click', () => {
      cargar(boton.dataset.page === 'next' ? pagina + 1 : Math.max(1, pagina - 1));
      region.scrollIntoView({ block: 'start' });
    });
  });
  region.querySelectorAll('[data-action="reintentar"]').forEach((b) => b.addEventListener('click', () => cargar()));
  return { cargar };
}
