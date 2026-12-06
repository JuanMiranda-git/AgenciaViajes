// ==========================================================
// core/session-store.js
// Almacenamiento puro de la sesion (sessionStorage). Separado de
// session.js para que http.js pueda leer el token sin un import
// circular. Nunca registra el token ni la contrasena.
// ==========================================================

import { STORAGE_KEYS } from './config.js';

export function getToken() {
  return sessionStorage.getItem(STORAGE_KEYS.token);
}

export function getUsuario() {
  const crudo = sessionStorage.getItem(STORAGE_KEYS.usuario);
  if (!crudo) return null;
  try { return JSON.parse(crudo); } catch { return null; }
}

export function saveSession(token, usuario) {
  sessionStorage.setItem(STORAGE_KEYS.token, token);
  sessionStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(usuario));
}

export function clearSession() {
  sessionStorage.removeItem(STORAGE_KEYS.token);
  sessionStorage.removeItem(STORAGE_KEYS.usuario);
}
