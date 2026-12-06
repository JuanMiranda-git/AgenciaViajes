// ==========================================================
// auth.fetch.js
// Autenticacion. Una funcion por operacion del backend.
// ==========================================================

import { request } from './core/http.js';

/** POST /api/v1/auth/login, acceso: PUBLIC */
export const login = (body) =>
  request('/auth/login', { method: 'POST', body, auth: false });

/** POST /api/v1/auth/logout, acceso: AUTH */
export const logout = (body) =>
  request('/auth/logout', { method: 'POST', body });

/** POST /api/v1/auth/recuperar, acceso: PUBLIC */
export const recuperar = (body) =>
  request('/auth/recuperar', { method: 'POST', body, auth: false });

/** POST /api/v1/auth/restablecer, acceso: PUBLIC */
export const restablecer = (body) =>
  request('/auth/restablecer', { method: 'POST', body, auth: false });

/** POST /api/v1/auth/registro, acceso: PUBLIC */
export const registro = (body) =>
  request('/auth/registro', { method: 'POST', body, auth: false });
