// ==========================================================
// core/http.js
// El UNICO archivo que llama a fetch(). Normaliza los tres
// sobres que devuelve el backend:
//   main    { ok, mensaje, data, meta? } | { ok:false, error:{codigo,mensaje,detalles?} }
//   crud    { success, message, data }   | { message }            (routers genericos)
//   weather { success, message, data }   | { success:false, message, data:{ error } }
// Nunca lanza excepciones hacia los controladores de pagina.
// ==========================================================

import { API_BASE_URL, WEATHER_BASE_URL, REQUEST_TIMEOUT_MS, LOGIN_URL } from './config.js';
import { getToken, clearSession } from './session-store.js';

function buildQuery(query) {
  const params = new URLSearchParams();
  if (!query) return '';
  for (const [clave, valor] of Object.entries(query)) {
    if (valor === undefined || valor === null || valor === '') continue;
    params.append(clave, Array.isArray(valor) ? valor.join(',') : String(valor));
  }
  const texto = params.toString();
  return texto ? `?${texto}` : '';
}

function fillPath(path, params = {}) {
  return path.replace(/:([A-Za-z]+)/g, (_, nombre) => {
    const valor = params[nombre];
    return valor === undefined || valor === null || valor === '' ? `:${nombre}` : encodeURIComponent(valor);
  });
}

function filenameFrom(headers, fallback) {
  const disp = headers.get('Content-Disposition') || '';
  const match = disp.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  return match ? decodeURIComponent(match[1]) : fallback;
}

function normalize(status, body, headers) {
  const base = { ok: false, status, data: null, meta: null, mensaje: '', error: null, raw: body, headers };

  if (body && typeof body === 'object' && 'ok' in body) {
    if (body.ok) return { ...base, ok: true, data: body.data ?? null, meta: body.meta ?? null, mensaje: body.mensaje || '' };
    const err = body.error || {};
    return {
      ...base,
      mensaje: err.mensaje || 'No se pudo completar la operación.',
      error: { codigo: err.codigo || 'INTERNO', mensaje: err.mensaje || '', detalles: err.detalles || null },
    };
  }

  if (body && typeof body === 'object' && 'success' in body) {
    if (body.success && status < 400) return { ...base, ok: true, data: body.data ?? null, mensaje: body.message || '' };
    const err = body.data && body.data.error ? body.data.error : {};
    return {
      ...base,
      data: body.data ?? null,
      mensaje: body.message || err.message || 'No se pudo completar la operación.',
      error: { codigo: err.code || codeFromStatus(status), mensaje: body.message || err.message || '', detalles: err.detalles || null },
    };
  }

  if (status >= 200 && status < 300) return { ...base, ok: true, data: body ?? null };

  const mensaje = body && body.message ? body.message : 'No se pudo completar la operación.';
  return { ...base, mensaje, error: { codigo: codeFromStatus(status), mensaje, detalles: null } };
}

function codeFromStatus(status) {
  if (status === 400) return 'VALIDACION';
  if (status === 401) return 'NO_AUTORIZADO';
  if (status === 403) return 'PROHIBIDO';
  if (status === 404) return 'NO_ENCONTRADO';
  if (status === 409) return 'DUPLICADO';
  if (status === 429) return 'TASA_EXCEDIDA';
  return 'INTERNO';
}

function redirectToLogin() {
  clearSession();
  if (!location.pathname.startsWith('/HTML/Login/')) {
    location.assign(`${LOGIN_URL}?motivo=sesion-expirada`);
  }
}

/**
 * request(path, opciones) -> resultado normalizado.
 * opciones: { method, params, query, body, auth=true, base='main', responseType='json', filename }
 */
export async function request(path, opciones = {}) {
  const {
    method = 'GET', params, query, body, auth = true,
    base = 'main', responseType = 'json', filename = 'archivo.pdf',
  } = opciones;

  const origen = base === 'weather' ? WEATHER_BASE_URL : API_BASE_URL;
  const url = `${origen}${fillPath(path, params)}${buildQuery(query)}`;
  const headers = { Accept: responseType === 'blob' ? 'application/pdf, application/json' : 'application/json' };
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const init = { method, headers };
  if (body !== undefined && body !== null && method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  init.signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const inicio = performance.now();

  let respuesta;
  try {
    respuesta = await fetch(url, init);
  } catch (error) {
    const timeout = error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return {
      ok: false, status: 0, data: null, meta: null, raw: null, headers: null, retryable: true,
      ms: Math.round(performance.now() - inicio), url, method,
      mensaje: timeout
        ? 'El servidor tardó demasiado en responder. Intenta de nuevo.'
        : 'No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.',
      error: { codigo: timeout ? 'TIMEOUT' : 'RED', mensaje: '', detalles: null },
    };
  }
  const ms = Math.round(performance.now() - inicio);
  const tipo = respuesta.headers.get('Content-Type') || '';

  if (responseType === 'blob' && respuesta.ok && !tipo.includes('application/json')) {
    const blob = await respuesta.blob();
    return {
      ok: true, status: respuesta.status, blob, contentType: tipo, ms, url, method,
      filename: filenameFrom(respuesta.headers, filename), data: null, meta: null, error: null, mensaje: 'Archivo listo para descargar.',
    };
  }

  let cuerpo = null;
  const texto = await respuesta.text();
  if (texto) {
    try { cuerpo = JSON.parse(texto); } catch { cuerpo = { message: texto.slice(0, 300) }; }
  }

  const resultado = { ...normalize(respuesta.status, cuerpo, respuesta.headers), ms, url, method };

  const esLogin = path.startsWith('/auth/login');
  if (respuesta.status === 401 && auth && !esLogin) {
    redirectToLogin();
  }
  return resultado;
}
