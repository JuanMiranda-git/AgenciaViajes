// ==========================================================
// core/session.js
// Sesion del lado del cliente: token JWT en sessionStorage,
// decodificacion del payload (sin verificar firma), expiracion,
// permisos con bypass de Administrador y redireccion por rol.
// El backend sigue siendo la autoridad; esto es solo experiencia.
// ==========================================================

import { ROLE_ROUTES, LOGIN_URL } from './config.js';
import { getToken, getUsuario, saveSession, clearSession } from './session-store.js';
import { request } from './http.js';

export { getToken, getUsuario, saveSession, clearSession };

export function getPayload() {
  const token = getToken();
  if (!token) return null;
  const partes = token.split('.');
  if (partes.length !== 3) return null;
  try {
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const relleno = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binario = atob(relleno);
    const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function isExpired() {
  const payload = getPayload();
  if (!payload || typeof payload.exp !== 'number') return true;
  return payload.exp * 1000 <= Date.now();
}

export function getSession() {
  const token = getToken();
  const usuario = getUsuario();
  if (!token || !usuario || isExpired()) return null;
  return { token, usuario, payload: getPayload() };
}

export function getRol() {
  const usuario = getUsuario();
  return usuario ? usuario.rol : null;
}

/** can('reservas', 'ver'): Administrador siempre puede; el resto segun el JWT. */
export function can(modulo, accion) {
  const sesion = getSession();
  if (!sesion) return false;
  if (sesion.usuario.rol === 'Administrador') return true;
  const moduloNormalizado = String(modulo).replace(/^\//, '');
  const permisos = (sesion.payload && sesion.payload.permisos) || [];
  const fila = permisos.find((p) => String(p.modulo ?? '').replace(/^\//, '') === moduloNormalizado);
  if (!fila) return false;
  return Number(fila[`puede_${accion}`]) === 1 || fila[`puede_${accion}`] === true;
}

export function dashboardFor(rol) {
  return ROLE_ROUTES[rol] || null;
}

export function redirectToDashboard(rol) {
  const destino = dashboardFor(rol);
  if (destino) {
    location.assign(destino);
    return true;
  }
  return false;
}

/**
 * Guardia de pagina. Devuelve la sesion si el rol esta permitido;
 * si no, redirige y devuelve null.
 */
export function requireRole(rolesPermitidos) {
  const sesion = getSession();
  if (!sesion) {
    clearSession();
    location.replace(`${LOGIN_URL}?motivo=sesion-expirada`);
    return null;
  }
  if (!rolesPermitidos.includes(sesion.usuario.rol)) {
    const destino = dashboardFor(sesion.usuario.rol);
    location.replace(destino || `${LOGIN_URL}?motivo=sin-permiso`);
    return null;
  }
  return sesion;
}

export async function logout() {
  try {
    if (getToken()) await request('/auth/logout', { method: 'POST' });
  } finally {
    clearSession();
    location.assign('/index.html');
  }
}

/** Minutos restantes de la sesion, o null. */
export function minutesLeft() {
  const payload = getPayload();
  if (!payload || typeof payload.exp !== 'number') return null;
  return Math.max(0, Math.round((payload.exp * 1000 - Date.now()) / 60000));
}
