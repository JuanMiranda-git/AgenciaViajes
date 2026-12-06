// ==========================================================
// core/weather-places.js
// Coordenadas de los destinos canonicos (Parametrizacion/seed.sql,
// tabla destinos). El catalogo publico no expone coordenadas
// (hallazgo G7), por eso el mapa vive aqui. Un destino ausente
// muestra "Aun no tenemos clima para este destino"; nunca se
// adivinan coordenadas ni se llama a un geocodificador externo.
// Para agregar un destino: una linea nueva con su nombre
// normalizado (minusculas, sin tildes).
// ==========================================================

export const WEATHER_PLACES = Object.freeze({
  'cartagena': { nombre: 'Cartagena', latitude: 10.391049, longitude: -75.479426, timezone: 'America/Bogota' },
  'salento': { nombre: 'Salento', latitude: 4.6374, longitude: -75.5706, timezone: 'America/Bogota' },
  'san andres': { nombre: 'San Andrés', latitude: 12.5847, longitude: -81.7006, timezone: 'America/Bogota' },
  'medellin': { nombre: 'Medellín', latitude: 6.2442, longitude: -75.5812, timezone: 'America/Bogota' },
});

export function normalizePlace(nombre) {
  return String(nombre ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function findPlace(nombre) {
  return WEATHER_PLACES[normalizePlace(nombre)] || null;
}
