// ==========================================================
// core/shell.js
// Enlaza la zona de sesion de la cabecera publica y de los
// paneles: nombre, rol, enlace "Mi panel" y "Cerrar sesion".
// Solo escribe texto, href y el atributo de estado data-sesion
// en <html>; el CSS decide que se ve en cada estado.
// ==========================================================

import { getSession, logout, dashboardFor, minutesLeft } from './session.js';

function iniciales(nombre) {
  return String(nombre || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
}

export function bindShell() {
  const sesion = getSession();
  document.documentElement.dataset.sesion = sesion ? 'autenticado' : 'invitado';

  if (sesion) {
    const { usuario } = sesion;
    document.querySelectorAll('[data-sesion-nombre]').forEach((n) => { n.textContent = usuario.nombre_completo || usuario.correo; });
    document.querySelectorAll('[data-sesion-rol]').forEach((n) => { n.textContent = usuario.rol; });
    document.querySelectorAll('[data-sesion-correo]').forEach((n) => { n.textContent = usuario.correo || ''; });
    document.querySelectorAll('[data-sesion-iniciales]').forEach((n) => { n.textContent = iniciales(usuario.nombre_completo); });
    document.querySelectorAll('[data-sesion-minutos]').forEach((n) => { n.textContent = String(minutesLeft() ?? 'Sin dato'); });
    const panel = dashboardFor(usuario.rol);
    document.querySelectorAll('a[data-sesion-panel]').forEach((a) => { if (panel) a.href = panel; });
  }

  document.querySelectorAll('[data-action="logout"]').forEach((boton) => {
    boton.addEventListener('click', (ev) => {
      ev.preventDefault();
      boton.setAttribute('aria-busy', 'true');
      logout();
    });
  });
  return sesion;
}
