// ==========================================================
// core/errors.js
// Traduce un resultado fallido de http.js a un mensaje para la
// persona usuaria: que paso, por que (si se sabe) y que hacer.
// ==========================================================

const MENSAJES = {
  VALIDACION: 'Revisa los datos marcados.',
  NO_AUTORIZADO: 'Tu sesión terminó. Inicia sesión de nuevo.',
  PROHIBIDO: 'Tu cuenta no tiene permiso para esta acción.',
  NO_ENCONTRADO: 'No encontramos ese registro.',
  DUPLICADO: 'Ya existe un registro con esos datos.',
  CONFLICTO: 'La operación no es posible en el estado actual del registro.',
  LLAVE_FORANEA: 'Uno de los registros relacionados no existe.',
  BASE_DATOS: 'No se pudo completar la operación. Intenta de nuevo en un momento.',
  TASA_EXCEDIDA: 'Hiciste demasiadas solicitudes seguidas. Espera un momento e intenta de nuevo.',
  INTERNO: 'No se pudo completar la operación. Intenta de nuevo.',
  RUTA_NO_ENCONTRADA: 'No se pudo completar la operación.',
  TIMEOUT: 'El servidor tardó demasiado en responder. Intenta de nuevo.',
  RED: 'No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.',
  // Clima
  DESTINO_SIN_COORDENADAS: 'Aún no tenemos clima para este destino.',
  LIMITE_TASA: 'El servicio de clima recibió muchas consultas. Intenta de nuevo en unos minutos.',
  ERROR_UPSTREAM: 'El servicio de clima no respondió. Intenta de nuevo.',
  SOLICITUD_RECHAZADA: 'El servicio de clima rechazó la consulta.',
  RESPUESTA_INVALIDA: 'El servicio de clima respondió con datos incompletos.',
  ERROR_INTERNO: 'No pudimos cargar el clima. Intenta de nuevo.',
};

/** Mensaje principal: el del backend cuando existe, si no el generico del codigo. */
export function messageFor(resultado) {
  if (!resultado || resultado.ok) return '';
  const codigo = resultado.error ? resultado.error.codigo : 'INTERNO';
  if (codigo === 'RUTA_NO_ENCONTRADA') {
    console.warn('Ruta no encontrada en el backend:', resultado.url);
  }
  if (codigo === 'BASE_DATOS' || codigo === 'INTERNO') return MENSAJES[codigo];
  return resultado.mensaje || MENSAJES[codigo] || MENSAJES.INTERNO;
}

/** Errores por campo: [{campo, mensaje}] cuando el backend los envia. */
export function fieldErrors(resultado) {
  const detalles = resultado && resultado.error && resultado.error.detalles;
  if (!Array.isArray(detalles)) return [];
  return detalles.filter((d) => d && d.campo).map((d) => ({ campo: d.campo, mensaje: d.mensaje || 'Valor no válido.' }));
}

export function isRetryable(resultado) {
  if (!resultado || resultado.ok) return false;
  const codigo = resultado.error ? resultado.error.codigo : '';
  return ['RED', 'TIMEOUT', 'BASE_DATOS', 'INTERNO', 'ERROR_UPSTREAM', 'LIMITE_TASA'].includes(codigo);
}
