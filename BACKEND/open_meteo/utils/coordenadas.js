/**
 * open_meteo/utils/coordenadas.js
 * ---------------------------------------------------------------------
 * Helpers de coordenadas, zonas horarias y fechas del modulo de clima.
 *
 * Se reutilizan los helpers de fechas de la aplicacion
 * (src/utils/fechas.js) para no crear una segunda forma de interpretar
 * "AAAA-MM-DD".
 */

const fechas = require('../../src/utils/fechas');
const WeatherError = require('../services/WeatherError');

const PRECISION_COORDENADA_DEFECTO = 4;

// ---------------------------------------------------------------------
// Coordenadas
// ---------------------------------------------------------------------

/** Convierte un valor a numero, o NaN si no es un numero utilizable. */
function aNumeroCoordenada(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return Number.NaN;
  }

  if (typeof valor === 'number') {
    return valor;
  }

  const texto = String(valor).trim();
  if (texto === '') {
    return Number.NaN;
  }

  return Number(texto);
}

/** La latitud debe ser un numero finito entre -90 y 90. */
function esLatitudValida(valor) {
  const numero = aNumeroCoordenada(valor);
  return Number.isFinite(numero) && numero >= -90 && numero <= 90;
}

/** La longitud debe ser un numero finito entre -180 y 180. */
function esLongitudValida(valor) {
  const numero = aNumeroCoordenada(valor);
  return Number.isFinite(numero) && numero >= -180 && numero <= 180;
}

/**
 * Convierte un query param (numero, texto, arreglo o lista separada por
 * comas) en un arreglo de textos no vacios.
 *
 * Ejemplos:
 *   "10.391"                         -> ["10.391"]
 *   "10.391,4.637"                   -> ["10.391", "4.637"]
 *   ["10.391", "4.637"]              -> ["10.391", "4.637"]
 */
function parsearListaCoordenadas(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return [];
  }

  if (Array.isArray(valor)) {
    return valor.flatMap((item) => parsearListaCoordenadas(item));
  }

  return String(valor)
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

/**
 * Valida y normaliza las listas de latitudes/longitudes.
 *
 * @param {*} latitudes
 * @param {*} longitudes
 * @param {object} opciones
 * @param {number} opciones.maxUbicaciones
 * @returns {{latitudes: number[], longitudes: number[]}}
 * @throws {WeatherError} con codigo VALIDACION
 */
function normalizarListasCoordenadas(latitudes, longitudes, opciones = {}) {
  const { maxUbicaciones = 20 } = opciones;
  const listaLatitudes = parsearListaCoordenadas(latitudes);
  const listaLongitudes = parsearListaCoordenadas(longitudes);

  if (listaLatitudes.length === 0) {
    throw WeatherError.validacion('El parametro "latitude" es obligatorio.');
  }

  if (listaLongitudes.length === 0) {
    throw WeatherError.validacion('El parametro "longitude" es obligatorio.');
  }

  if (listaLatitudes.length !== listaLongitudes.length) {
    throw WeatherError.validacion(
      'Las listas de "latitude" y "longitude" deben tener la misma cantidad de elementos.'
    );
  }

  if (listaLatitudes.length > maxUbicaciones) {
    throw WeatherError.validacion(
      `No se pueden consultar mas de ${maxUbicaciones} ubicaciones a la vez.`
    );
  }

  const latitudesNumericas = [];
  const longitudesNumericas = [];

  listaLatitudes.forEach((valor, indice) => {
    if (!esLatitudValida(valor)) {
      throw WeatherError.validacion(
        `La latitud en la posicion ${indice + 1} debe estar entre -90 y 90.`
      );
    }
    latitudesNumericas.push(aNumeroCoordenada(valor));
  });

  listaLongitudes.forEach((valor, indice) => {
    if (!esLongitudValida(valor)) {
      throw WeatherError.validacion(
        `La longitud en la posicion ${indice + 1} debe estar entre -180 y 180.`
      );
    }
    longitudesNumericas.push(aNumeroCoordenada(valor));
  });

  return {
    latitudes: latitudesNumericas,
    longitudes: longitudesNumericas,
  };
}

/** Redondea una coordenada a la precision indicada. */
function redondearCoordenada(valor, precision = PRECISION_COORDENADA_DEFECTO) {
  const numero = aNumeroCoordenada(valor);
  if (!Number.isFinite(numero)) {
    return null;
  }

  const factor = 10 ** precision;
  return Math.round(numero * factor) / factor;
}

/**
 * Construye la clave estable de cache:
 * weather|v1|<latitudes>|<longitudes>|<timezone>|<startDate>|<endDate>
 */
function construirClaveCache({
  latitudes,
  longitudes,
  zonaHoraria,
  fechaInicio,
  fechaFin,
  precision = PRECISION_COORDENADA_DEFECTO,
}) {
  const lats = latitudes.map((valor) => redondearCoordenada(valor, precision)).join(',');
  const lons = longitudes.map((valor) => redondearCoordenada(valor, precision)).join(',');
  return `weather|v1|${lats}|${lons}|${zonaHoraria}|${fechaInicio}|${fechaFin}`;
}

// ---------------------------------------------------------------------
// Zona horaria
// ---------------------------------------------------------------------

/**
 * Valida una zona horaria. Acepta el valor especial "auto" y cualquier
 * identificador IANA que Intl.DateTimeFormat reconozca.
 */
function zonaHorariaValida(zona) {
  if (zona === 'auto') {
    return true;
  }

  if (typeof zona !== 'string' || zona.trim() === '') {
    return false;
  }

  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zona }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

/**
 * Precedencia de zona horaria:
 *   query.timezone -> destino.zonaHoraria -> paquete.zonaHoraria -> defecto
 *
 * Una zona de query invalida es un error de validacion (400). Una zona
 * de destino/paquete invalida se ignora (null interno) y se aplica el
 * valor por defecto configurado, nunca un "auto" hardcodeado.
 */
function resolverZonaHoraria({ solicitada, destino, paquete, defecto = 'auto' }) {
  const tieneSolicitada =
    solicitada !== null && solicitada !== undefined && String(solicitada).trim() !== '';

  if (tieneSolicitada) {
    if (!zonaHorariaValida(solicitada)) {
      throw WeatherError.validacion(
        `La zona horaria "${solicitada}" no es valida. Usa "auto" o un identificador IANA (por ejemplo America/Bogota).`
      );
    }
    return { zonaHoraria: solicitada, origen: 'query' };
  }

  if (zonaHorariaValida(destino)) {
    return { zonaHoraria: destino, origen: 'destino' };
  }

  if (zonaHorariaValida(paquete)) {
    return { zonaHoraria: paquete, origen: 'paquete' };
  }

  const zonaDefecto = zonaHorariaValida(defecto) ? defecto : 'auto';
  return { zonaHoraria: zonaDefecto, origen: 'defecto' };
}

// ---------------------------------------------------------------------
// Fechas (reutilizando src/utils/fechas)
// ---------------------------------------------------------------------

/** Formatea un Date como "AAAA-MM-DD" usando sus componentes locales. */
function formatearFechaISO(fecha) {
  if (!(fecha instanceof Date) || Number.isNaN(fecha.getTime())) {
    return null;
  }

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/** Fecha de hoy en formato "AAAA-MM-DD". */
function hoyISO(ahora = new Date()) {
  return formatearFechaISO(ahora);
}

/** Suma (o resta, con dias negativos) dias a una fecha ISO. */
function sumarDiasISO(fechaISO, dias) {
  if (!fechas.esFechaISOValida(fechaISO) || !Number.isInteger(dias)) {
    return null;
  }

  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  fecha.setUTCDate(fecha.getUTCDate() + dias);

  const anioResultado = fecha.getUTCFullYear();
  const mesResultado = String(fecha.getUTCMonth() + 1).padStart(2, '0');
  const diaResultado = String(fecha.getUTCDate()).padStart(2, '0');
  return `${anioResultado}-${mesResultado}-${diaResultado}`;
}

function restarDiasISO(fechaISO, dias) {
  return sumarDiasISO(fechaISO, -dias);
}

/** Diferencia en dias entre dos fechas ISO (hasta - desde). */
function diferenciaDiasISO(desdeISO, hastaISO) {
  if (!fechas.esFechaISOValida(desdeISO) || !fechas.esFechaISOValida(hastaISO)) {
    return null;
  }

  const [anioDesde, mesDesde, diaDesde] = desdeISO.split('-').map(Number);
  const [anioHasta, mesHasta, diaHasta] = hastaISO.split('-').map(Number);

  const desde = Date.UTC(anioDesde, mesDesde - 1, diaDesde);
  const hasta = Date.UTC(anioHasta, mesHasta - 1, diaHasta);

  return Math.round((hasta - desde) / 86400000);
}

/** Lista inclusiva de fechas ISO entre inicio y fin. */
function listarFechas(inicioISO, finISO) {
  if (!fechas.esFechaISOValida(inicioISO) || !fechas.esFechaISOValida(finISO)) {
    return [];
  }

  if (finISO < inicioISO) {
    return [];
  }

  const total = diferenciaDiasISO(inicioISO, finISO);
  if (total === null || total < 0) {
    return [];
  }

  // Proteccion contra rangos absurdamente grandes.
  if (total > 400) {
    return [];
  }

  const fechasLista = [];
  for (let indice = 0; indice <= total; indice += 1) {
    fechasLista.push(sumarDiasISO(inicioISO, indice));
  }
  return fechasLista;
}

/** Indica si la fecha ISO es anterior a hoy. */
function esFechaPasada(fechaISO, hoy = hoyISO()) {
  return fechas.esFechaISOValida(fechaISO) && fechaISO < hoy;
}

module.exports = {
  PRECISION_COORDENADA_DEFECTO,
  aNumeroCoordenada,
  esLatitudValida,
  esLongitudValida,
  parsearListaCoordenadas,
  normalizarListasCoordenadas,
  redondearCoordenada,
  construirClaveCache,
  zonaHorariaValida,
  resolverZonaHoraria,
  formatearFechaISO,
  hoyISO,
  sumarDiasISO,
  restarDiasISO,
  diferenciaDiasISO,
  listarFechas,
  esFechaPasada,
  esFechaISOValida: fechas.esFechaISOValida,
};
