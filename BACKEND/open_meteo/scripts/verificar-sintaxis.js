#!/usr/bin/env node
/**
 * open_meteo/scripts/verificar-sintaxis.js
 * ---------------------------------------------------------------------
 * Verificacion de sintaxis sin dependencias nuevas.
 *
 * Recorre src/ y open_meteo/ y ejecuta `node --check` sobre cada archivo
 * .js. No ejecuta la aplicacion ni se conecta a la base de datos.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const RAIZ_BACKEND = path.resolve(__dirname, '../..');
const DIRECTORIOS = [
  path.join(RAIZ_BACKEND, 'src'),
  path.join(RAIZ_BACKEND, 'open_meteo'),
];

const ARCHIVOS_REQUERIDOS = [
  'open_meteo/services/OpenMeteoClient.js',
  'open_meteo/services/WeatherService.js',
  'open_meteo/services/WeatherCache.js',
  'open_meteo/services/WeatherError.js',
  'open_meteo/services/WeatherNormalizer.js',
  'open_meteo/services/DestinosService.js',
  'open_meteo/services/index.js',
  'open_meteo/controllers/WeatherController.js',
  'open_meteo/routes/WeatherRoutes.js',
  'open_meteo/migrations/002_create_destinos_weather.sql',
  'open_meteo/migrations/rollback_002_create_destinos_weather.sql',
  'open_meteo/tests',
  '../README', // documentacion unica del proyecto, incluye el modulo de clima
];

function listarArchivosJs(directorio) {
  if (!fs.existsSync(directorio)) {
    return [];
  }

  const archivos = [];
  const entradas = fs.readdirSync(directorio, { withFileTypes: true });

  for (const entrada of entradas) {
    if (entrada.name === 'node_modules' || entrada.name === '.git') {
      continue;
    }

    const ruta = path.join(directorio, entrada.name);

    if (entrada.isDirectory()) {
      archivos.push(...listarArchivosJs(ruta));
    } else if (entrada.isFile() && entrada.name.endsWith('.js')) {
      archivos.push(ruta);
    }
  }

  return archivos;
}

function main() {
  const errores = [];

  for (const requerido of ARCHIVOS_REQUERIDOS) {
    const ruta = path.join(RAIZ_BACKEND, requerido);
    if (!fs.existsSync(ruta)) {
      errores.push(`Falta el archivo o directorio requerido: ${requerido}`);
    }
  }

  const archivos = DIRECTORIOS.flatMap(listarArchivosJs);

  for (const archivo of archivos) {
    try {
      execFileSync(process.execPath, ['--check', archivo], {
        stdio: 'pipe',
      });
    } catch (error) {
      const detalle = error.stderr ? error.stderr.toString().trim() : error.message;
      errores.push(`${path.relative(RAIZ_BACKEND, archivo)}\n${detalle}`);
    }
  }

  if (errores.length > 0) {
    console.error('Errores de sintaxis o estructura encontrados:\n');
    errores.forEach((error) => console.error(`- ${error}\n`));
    process.exit(1);
  }

  console.log(`Sintaxis verificada correctamente en ${archivos.length} archivos JS.`);
}

main();
