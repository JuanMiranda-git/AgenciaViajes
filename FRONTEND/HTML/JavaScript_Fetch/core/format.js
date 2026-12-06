// ==========================================================
// core/format.js
// Formato de datos para mostrar (es-CO). Funciones puras.
// ==========================================================

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const FECHA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });
const FECHA_LARGA = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota' });
const FECHA_HORA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' });
const NUM = new Intl.NumberFormat('es-CO');

const ESTADOS = {
  borrador: 'Borrador', publicado: 'Publicado', inactivo: 'Inactivo', activo: 'Activo',
  pendiente: 'Pendiente', confirmada: 'Confirmada', cancelada: 'Cancelada', completada: 'Completada', finalizada: 'Finalizada',
  pagada: 'Pagada', anulada: 'Anulada', parcial: 'Pago parcial',
  radicada: 'Radicada', en_tramite: 'En trámite', respondida: 'Respondida', cerrada: 'Cerrada',
  en_ejecucion: 'En ejecución', finalizado: 'Finalizado', terminado_anticipadamente: 'Terminado antes de tiempo',
  enviado: 'Enviado', fallido: 'Fallido', aprobado: 'Aprobado', rechazado: 'Rechazado',
  nacional: 'Nacional', internacional: 'Internacional',
  alimentacion: 'Alimentación', vuelo: 'Vuelo', hotel: 'Hotel', traslado: 'Traslado', excursion: 'Excursión',
  peticion: 'Petición', queja: 'Queja', reclamo: 'Reclamo', sugerencia: 'Sugerencia',
  cultural: 'Cultural', aventura: 'Aventura', gastronomico: 'Gastronómico', ecologico: 'Ecológico',
};

/** Convierte "2027-01-10" en fecha local sin corrimiento de zona horaria. */
function toDate(valor) {
  if (valor instanceof Date) return valor;
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) return new Date(`${valor}T12:00:00-05:00`);
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

/** Texto para un valor ausente. */
export const VACIO = 'Sin dato';

export function formatCurrency(valor) {
  const n = Number(valor);
  return valor === null || valor === undefined || valor === '' || Number.isNaN(n) ? VACIO : COP.format(n);
}

export function formatNumber(valor) {
  const n = Number(valor);
  return Number.isNaN(n) ? String(valor ?? VACIO) : NUM.format(n);
}

export function formatDate(valor) {
  if (!valor) return VACIO;
  const fecha = toDate(valor);
  return fecha ? FECHA.format(fecha) : String(valor);
}

export function formatLongDate(valor) {
  const fecha = toDate(valor);
  return fecha ? FECHA_LARGA.format(fecha) : String(valor ?? '');
}

export function formatDateTime(valor) {
  if (!valor) return VACIO;
  const fecha = toDate(valor);
  return fecha ? FECHA_HORA.format(fecha) : String(valor);
}

export function formatBoolean(valor) {
  if (valor === null || valor === undefined || valor === '') return VACIO;
  return valor === true || valor === 1 || valor === '1' || valor === 'true' ? 'Sí' : 'No';
}

export function formatEstado(valor) {
  if (valor === null || valor === undefined || valor === '') return VACIO;
  return ESTADOS[valor] || String(valor).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

export function truncate(texto, max = 80) {
  const s = String(texto ?? '');
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/** Fecha de hoy en Bogota como YYYY-MM-DD. */
export function todayISO(offsetDias = 0) {
  const ahora = new Date(Date.now() + offsetDias * 86400000);
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora);
  return partes;
}

/** Etiqueta legible a partir de un nombre de campo (snake_case o camelCase). */
const PALABRAS = {
  descripcion: 'descripción', numero: 'número', telefono: 'teléfono', direccion: 'dirección', categoria: 'categoría',
  categorias: 'categorías', informacion: 'información', calificacion: 'calificación', anulacion: 'anulación',
  cancelacion: 'cancelación', radicacion: 'radicación', aceptacion: 'aceptación', vehiculo: 'vehículo',
  codigo: 'código', modulo: 'módulo', modulos: 'módulos', interes: 'interés', dia: 'día', dias: 'días',
  contrasena: 'contraseña', confirmacion: 'confirmación', duracion: 'duración', programacion: 'programación',
  generacion: 'generación', recuperacion: 'recuperación', notificacion: 'notificación', interaccion: 'interacción',
  pais: 'país', ultimo: 'último', id: 'ID', nit: 'NIT', rnt: 'RNT', url: 'URL', html: 'HTML', pdf: 'PDF', jti: 'JTI',
  periodo: 'período', metricas: 'métricas', pagina: 'página', cupos: 'cupos', fecha: 'fecha',
};

export function humanize(campo) {
  const palabras = String(campo)
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((p) => PALABRAS[p] || p);
  const texto = palabras.join(' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Formatea segun la pista data-format de una columna. */
export function formatBy(tipo, valor) {
  switch (tipo) {
    case 'currency': return formatCurrency(valor);
    case 'date': return formatDate(valor);
    case 'datetime': return formatDateTime(valor);
    case 'bool': return formatBoolean(valor);
    case 'estado': return formatEstado(valor);
    case 'number': return formatNumber(valor);
    case 'truncate': return truncate(valor, 60);
    default: return valor === null || valor === undefined || valor === '' ? VACIO : String(valor);
  }
}
