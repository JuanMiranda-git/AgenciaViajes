// ==========================================================
// core/pagination.js
// Lee y construye parametros de paginacion. La paginacion vive
// en la URL (?page=2&limit=20) para que el estado se pueda
// compartir y recargar.
// ==========================================================

import { PAGE_LIMITS } from './config.js';

export function readPageParams(searchParams, contexto = 'dashboard') {
  const params = {};
  for (const [clave, valor] of searchParams.entries()) {
    if (valor !== '') params[clave] = valor;
  }
  params.page = Math.max(1, parseInt(params.page, 10) || 1);
  params.limit = Math.max(1, parseInt(params.limit, 10) || PAGE_LIMITS[contexto] || 20);
  return params;
}

export function buildPageQuery(params = {}, contexto = 'dashboard') {
  return {
    ...params,
    page: params.page || 1,
    limit: params.limit || PAGE_LIMITS[contexto] || 20,
  };
}

/** Normaliza el objeto meta del backend a {pagina, totalPaginas, total, ...}. */
export function pageInfo(meta, filas = 0) {
  if (!meta) return { pagina: 1, totalPaginas: 1, total: filas, anterior: false, siguiente: false };
  const pagina = Number(meta.pagina) || 1;
  const totalPaginas = Number(meta.totalPaginas) || Math.max(1, Math.ceil((Number(meta.total) || 0) / (Number(meta.limite) || 1)));
  return {
    pagina,
    totalPaginas,
    total: Number(meta.total) || filas,
    anterior: meta.hayPaginaAnterior ?? pagina > 1,
    siguiente: meta.hayPaginaSiguiente ?? pagina < totalPaginas,
  };
}
