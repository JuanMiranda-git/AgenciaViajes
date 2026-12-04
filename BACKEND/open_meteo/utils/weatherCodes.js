/**
 * open_meteo/utils/weatherCodes.js
 * ---------------------------------------------------------------------
 * Mapa de codigos WMO (World Meteorological Organization) que devuelve
 * Open-Meteo a un DTO entendible por la agencia.
 *
 * Cada entrada incluye:
 *   - descripcion: texto en espanol para el usuario final.
 *   - categoria:   agrupacion operativa (despejado, lluvia, tormenta...).
 *   - nivelAviso:  informativo | precaucion | alto.
 *   - notaOperativa: recomendacion breve para el viajero.
 *   - actividadAlAireLibre: si se recomienda planear actividades al aire libre.
 *
 * IMPORTANTE: obtenerCodigoClima devuelve SIEMPRE una copia. Asi nadie
 * puede modificar el mapa interno de la aplicacion.
 */

const CODIGO_DESCONOCIDO = Object.freeze({
  descripcion: 'Condicion desconocida',
  categoria: 'desconocida',
  nivelAviso: 'informativo',
  notaOperativa: 'Consulta el pronostico antes de salir.',
  actividadAlAireLibre: false,
});

const CODIGOS_WMO = Object.freeze({
  0: Object.freeze({
    descripcion: 'Cielo despejado',
    categoria: 'despejado',
    nivelAviso: 'informativo',
    notaOperativa: 'Excelente dia para actividades al aire libre.',
    actividadAlAireLibre: true,
  }),
  1: Object.freeze({
    descripcion: 'Mayormente despejado',
    categoria: 'despejado',
    nivelAviso: 'informativo',
    notaOperativa: 'Buen clima para recorridos y caminatas.',
    actividadAlAireLibre: true,
  }),
  2: Object.freeze({
    descripcion: 'Parcialmente nublado',
    categoria: 'nublado',
    nivelAviso: 'informativo',
    notaOperativa: 'Clima agradable; lleva una capa ligera por si refresca.',
    actividadAlAireLibre: true,
  }),
  3: Object.freeze({
    descripcion: 'Nublado',
    categoria: 'nublado',
    nivelAviso: 'informativo',
    notaOperativa: 'Cielo cubierto sin lluvia relevante.',
    actividadAlAireLibre: true,
  }),
  45: Object.freeze({
    descripcion: 'Niebla',
    categoria: 'niebla',
    nivelAviso: 'precaucion',
    notaOperativa: 'Reduce la visibilidad; conduce con precaucion.',
    actividadAlAireLibre: false,
  }),
  48: Object.freeze({
    descripcion: 'Niebla con escarcha',
    categoria: 'niebla',
    nivelAviso: 'precaucion',
    notaOperativa: 'Visibilidad reducida y superficies resbaladizas.',
    actividadAlAireLibre: false,
  }),
  51: Object.freeze({
    descripcion: 'Llovizna ligera',
    categoria: 'llovizna',
    nivelAviso: 'informativo',
    notaOperativa: 'Lleva impermeable para caminatas cortas.',
    actividadAlAireLibre: true,
  }),
  53: Object.freeze({
    descripcion: 'Llovizna moderada',
    categoria: 'llovizna',
    nivelAviso: 'precaucion',
    notaOperativa: 'Lleva impermeable y calzado adecuado.',
    actividadAlAireLibre: false,
  }),
  55: Object.freeze({
    descripcion: 'Llovizna intensa',
    categoria: 'llovizna',
    nivelAviso: 'precaucion',
    notaOperativa: 'Evita actividades prolongadas al aire libre.',
    actividadAlAireLibre: false,
  }),
  56: Object.freeze({
    descripcion: 'Llovizna helada ligera',
    categoria: 'llovizna',
    nivelAviso: 'precaucion',
    notaOperativa: 'Superficies resbaladizas; extrema precauciones.',
    actividadAlAireLibre: false,
  }),
  57: Object.freeze({
    descripcion: 'Llovizna helada intensa',
    categoria: 'llovizna',
    nivelAviso: 'alto',
    notaOperativa: 'Riesgo de hielo; evita desplazamientos innecesarios.',
    actividadAlAireLibre: false,
  }),
  61: Object.freeze({
    descripcion: 'Lluvia ligera',
    categoria: 'lluvia',
    nivelAviso: 'informativo',
    notaOperativa: 'Lleva paraguas y protege el equipaje.',
    actividadAlAireLibre: true,
  }),
  63: Object.freeze({
    descripcion: 'Lluvia moderada',
    categoria: 'lluvia',
    nivelAviso: 'precaucion',
    notaOperativa: 'Planea actividades bajo techo como alternativa.',
    actividadAlAireLibre: false,
  }),
  65: Object.freeze({
    descripcion: 'Lluvia intensa',
    categoria: 'lluvia',
    nivelAviso: 'alto',
    notaOperativa: 'Evita zonas inundables y recorridos largos.',
    actividadAlAireLibre: false,
  }),
  66: Object.freeze({
    descripcion: 'Lluvia helada ligera',
    categoria: 'lluvia',
    nivelAviso: 'alto',
    notaOperativa: 'Riesgo de hielo en carreteras y aceras.',
    actividadAlAireLibre: false,
  }),
  67: Object.freeze({
    descripcion: 'Lluvia helada intensa',
    categoria: 'lluvia',
    nivelAviso: 'alto',
    notaOperativa: 'Condiciones peligrosas; pospón desplazamientos.',
    actividadAlAireLibre: false,
  }),
  71: Object.freeze({
    descripcion: 'Nevada ligera',
    categoria: 'nieve',
    nivelAviso: 'precaucion',
    notaOperativa: 'Lleva ropa termica y calzado impermeable.',
    actividadAlAireLibre: true,
  }),
  73: Object.freeze({
    descripcion: 'Nevada moderada',
    categoria: 'nieve',
    nivelAviso: 'precaucion',
    notaOperativa: 'Puede haber demoras en transportes.',
    actividadAlAireLibre: false,
  }),
  75: Object.freeze({
    descripcion: 'Nevada intensa',
    categoria: 'nieve',
    nivelAviso: 'alto',
    notaOperativa: 'Evita desplazamientos hasta que mejoren las condiciones.',
    actividadAlAireLibre: false,
  }),
  77: Object.freeze({
    descripcion: 'Granos de nieve',
    categoria: 'nieve',
    nivelAviso: 'precaucion',
    notaOperativa: 'Superficies resbaladizas; camina con cuidado.',
    actividadAlAireLibre: false,
  }),
  80: Object.freeze({
    descripcion: 'Chubascos ligeros',
    categoria: 'lluvia',
    nivelAviso: 'informativo',
    notaOperativa: 'Lleva impermeable; los chubascos suelen ser cortos.',
    actividadAlAireLibre: true,
  }),
  81: Object.freeze({
    descripcion: 'Chubascos moderados',
    categoria: 'lluvia',
    nivelAviso: 'precaucion',
    notaOperativa: 'Ten un plan bajo techo para las horas de lluvia.',
    actividadAlAireLibre: false,
  }),
  82: Object.freeze({
    descripcion: 'Chubascos violentos',
    categoria: 'lluvia',
    nivelAviso: 'alto',
    notaOperativa: 'Evita actividades al aire libre y zonas de riesgo.',
    actividadAlAireLibre: false,
  }),
  85: Object.freeze({
    descripcion: 'Chubascos de nieve ligeros',
    categoria: 'nieve',
    nivelAviso: 'precaucion',
    notaOperativa: 'Visibilidad variable; conduce con precaucion.',
    actividadAlAireLibre: false,
  }),
  86: Object.freeze({
    descripcion: 'Chubascos de nieve intensos',
    categoria: 'nieve',
    nivelAviso: 'alto',
    notaOperativa: 'Condiciones de viaje peligrosas.',
    actividadAlAireLibre: false,
  }),
  95: Object.freeze({
    descripcion: 'Tormenta electrica',
    categoria: 'tormenta',
    nivelAviso: 'alto',
    notaOperativa: 'Busca refugio bajo techo; evita zonas abiertas.',
    actividadAlAireLibre: false,
  }),
  96: Object.freeze({
    descripcion: 'Tormenta con granizo ligero',
    categoria: 'tormenta',
    nivelAviso: 'alto',
    notaOperativa: 'Riesgo de granizo; protege vehiculos y equipaje.',
    actividadAlAireLibre: false,
  }),
  99: Object.freeze({
    descripcion: 'Tormenta con granizo intenso',
    categoria: 'tormenta',
    nivelAviso: 'alto',
    notaOperativa: 'Condiciones severas; permanece bajo refugio.',
    actividadAlAireLibre: false,
  }),
});

/**
 * Devuelve una copia de la informacion asociada a un codigo WMO.
 *
 * @param {number|string|null|undefined} codigo
 * @returns {{codigo: number|null, descripcion: string, categoria: string, nivelAviso: string, notaOperativa: string, actividadAlAireLibre: boolean}}
 */
function obtenerCodigoClima(codigo) {
  const numero = Number(codigo);

  if (!Number.isFinite(numero) || CODIGOS_WMO[numero] === undefined) {
    return { codigo: Number.isFinite(numero) ? numero : null, ...CODIGO_DESCONOCIDO };
  }

  return { codigo: numero, ...CODIGOS_WMO[numero] };
}

/** Indica si el codigo existe en el mapa WMO. */
function esCodigoConocido(codigo) {
  const numero = Number(codigo);
  return Number.isFinite(numero) && CODIGOS_WMO[numero] !== undefined;
}

module.exports = {
  CODIGOS_WMO,
  CODIGO_DESCONOCIDO,
  obtenerCodigoClima,
  esCodigoConocido,
};
