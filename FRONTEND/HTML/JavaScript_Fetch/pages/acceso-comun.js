// Comun a las paginas de acceso: una sesion vigente va directo a su
// panel, y el motivo de la redireccion (?motivo=) se muestra.
import { getSession, redirectToDashboard } from '../core/session.js';
import { bindShell } from '../core/shell.js';

const MOTIVOS = {
  'sesion-expirada': 'Tu sesión terminó. Inicia sesión de nuevo para continuar.',
  'sin-permiso': 'Tu cuenta no tiene acceso a esa sección.',
};

export function prepararAcceso({ redirigir = true } = {}) {
  const sesion = getSession();
  if (sesion && redirigir && redirectToDashboard(sesion.usuario.rol)) return false;
  bindShell();
  const motivo = new URLSearchParams(location.search).get('motivo');
  const nodo = document.querySelector('[data-role="motivo"]');
  if (nodo) nodo.textContent = MOTIVOS[motivo] || '';
  return true;
}
