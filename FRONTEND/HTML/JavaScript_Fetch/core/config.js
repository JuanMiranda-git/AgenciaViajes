// ==========================================================
// core/config.js
// Constantes de conexion con el backend. Para produccion,
// reemplaza los origenes por el del backend desplegado.
// ==========================================================

// El backend (npm start) sirve tambien este frontend, asi que por
// defecto la API vive en el mismo origen que la pagina. Si el sitio
// se sirve desde otro servidor (p. ej. un servidor estatico en otro
// puerto), se usa el backend local en el puerto 3000.
const BACKEND_PORT = '3000';
const MISMO_ORIGEN = typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && location.port === BACKEND_PORT;
export const BACKEND_ORIGIN = MISMO_ORIGEN ? location.origin : `http://localhost:${BACKEND_PORT}`;
export const API_BASE_URL = `${BACKEND_ORIGIN}/api/v1`;
export const WEATHER_BASE_URL = `${BACKEND_ORIGIN}/api/weather`;
export const APP_BASE = '/';

export const STORAGE_KEYS = Object.freeze({
  token: 'toh.token',
  usuario: 'toh.usuario',
});

export const LOGIN_URL = '/HTML/Login/login.html';

// Rol (usuario.rol de /auth/login) -> panel.
export const ROLE_ROUTES = Object.freeze({
  'Administrador': '/HTML/Management_Dashboard/index.html',
  'Cliente': '/HTML/Personal_Dashboard/index.html',
  'Agente de viajes': '/HTML/Worker_Dashboard/index.html',
});

export const DEFAULT_TIMEZONE = 'America/Bogota';
export const WEATHER_FORECAST_MAX_DAYS = 16;
export const WEATHER_FORECAST_DEFAULT_DAYS = 7;
export const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
export const REQUEST_TIMEOUT_MS = 15000;

export const PAGE_LIMITS = Object.freeze({
  dashboard: 20,
  catalogo: 12,
  consola: 50,
});
