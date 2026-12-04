const test = require('node:test');
const assert = require('node:assert/strict');

const DestinosService = require('../services/DestinosService');

function crearDb(reglas) {
  return {
    async ejecutarConsulta(sql, parametros) {
      for (const [patron, valor] of reglas) {
        if (sql.includes(patron)) {
          if (valor instanceof Error) {
            throw valor;
          }
          return typeof valor === 'function' ? valor(sql, parametros) : valor;
        }
      }
      return [];
    },
  };
}

const FILA_LEGACY = {
  id_paquete: 1,
  nombre: 'Paquete legacy',
  fecha_inicio: '2026-06-01',
  fecha_fin: '2026-06-03',
  id_destino: null,
  paquete_latitud: 10.391049,
  paquete_longitud: -75.479426,
  paquete_zona_horaria: 'America/Bogota',
  destino_latitud: null,
  destino_longitud: null,
  destino_zona_horaria: null,
};

test('compatibilidad: paquete legacy sin id_destino usa sus columnas', async () => {
  const servicio = new DestinosService({
    database: crearDb([['FROM paquetes_turisticos', [FILA_LEGACY]]]),
  });

  const resolucion = await servicio.resolverPaquete(1);

  assert.equal(resolucion.origenCoordenadas, 'paquete');
  assert.deepEqual(resolucion.latitudes, [10.391049]);
  assert.deepEqual(resolucion.longitudes, [-75.479426]);
  assert.equal(resolucion.zonaHoraria, 'America/Bogota');
  assert.equal(resolucion.fechas.inicio, '2026-06-01');
});

test('compatibilidad: el destino prevalece sobre las columnas legacy', async () => {
  const fila = {
    ...FILA_LEGACY,
    id_destino: 9,
    destino_latitud: 4.6374,
    destino_longitud: -75.5706,
    destino_zona_horaria: 'America/Bogota',
  };

  const servicio = new DestinosService({
    database: crearDb([['FROM paquetes_turisticos', [fila]]]),
  });

  const resolucion = await servicio.resolverPaquete(1);

  assert.equal(resolucion.origenCoordenadas, 'destino');
  assert.deepEqual(resolucion.latitudes, [4.6374]);
  assert.deepEqual(resolucion.longitudes, [-75.5706]);
});

test('compatibilidad: zona invalida se devuelve como null (sin forzar auto)', async () => {
  const fila = {
    ...FILA_LEGACY,
    paquete_zona_horaria: 'Bogota',
  };

  const servicio = new DestinosService({
    database: crearDb([['FROM paquetes_turisticos', [fila]]]),
  });

  const resolucion = await servicio.resolverPaquete(1);

  assert.equal(resolucion.zonaHoraria, null);
});

test('compatibilidad: sin coordenadas validas responde DESTINO_SIN_COORDENADAS', async () => {
  const fila = {
    ...FILA_LEGACY,
    paquete_latitud: null,
    paquete_longitud: null,
    paquete_zona_horaria: null,
  };

  const servicio = new DestinosService({
    database: crearDb([['FROM paquetes_turisticos', [fila]]]),
  });

  await assert.rejects(
    () => servicio.resolverPaquete(1),
    (error) => {
      assert.equal(error.code, 'DESTINO_SIN_COORDENADAS');
      assert.equal(error.httpStatus, 400);
      return true;
    }
  );
});

test('compatibilidad: paquete inexistente devuelve null (404 en el controlador)', async () => {
  const servicio = new DestinosService({
    database: crearDb([['FROM paquetes_turisticos', []]]),
  });

  assert.equal(await servicio.resolverPaquete(999), null);
});

test('compatibilidad: itinerario resuelve desde su paquete', async () => {
  const filaItinerario = {
    id_itinerario: 1,
    nombre: 'Itinerario cultural',
    fecha_inicio: '2026-06-01',
    fecha_fin: '2026-06-04',
    paquete_fecha_inicio: '2026-06-01',
    paquete_fecha_fin: '2026-06-03',
    paquete_latitud: 10.391049,
    paquete_longitud: -75.479426,
    paquete_zona_horaria: 'America/Bogota',
    destino_latitud: null,
    destino_longitud: null,
    destino_zona_horaria: null,
  };

  const servicio = new DestinosService({
    database: crearDb([
      ['FROM itinerarios', [filaItinerario]],
      ['FROM actividades_itinerario', []],
    ]),
  });

  const resolucion = await servicio.resolverItinerario(1);

  assert.equal(resolucion.origenCoordenadas, 'paquete');
  assert.deepEqual(resolucion.latitudes, [10.391049]);
  assert.equal(resolucion.fechas.inicio, '2026-06-01');
  assert.equal(resolucion.paradas, 0);
});

test('compatibilidad: itinerario agrega paradas con destino propio sin duplicar', async () => {
  const filaItinerario = {
    id_itinerario: 1,
    nombre: 'Itinerario con paradas',
    fecha_inicio: '2026-06-01',
    fecha_fin: '2026-06-04',
    paquete_fecha_inicio: '2026-06-01',
    paquete_fecha_fin: '2026-06-03',
    paquete_latitud: 10.391049,
    paquete_longitud: -75.479426,
    paquete_zona_horaria: 'America/Bogota',
    destino_latitud: null,
    destino_longitud: null,
    destino_zona_horaria: null,
  };

  const paradas = [
    { latitud: 10.391049, longitud: -75.479426, zona_horaria: 'America/Bogota' },
    { latitud: 4.6374, longitud: -75.5706, zona_horaria: 'America/Bogota' },
  ];

  const servicio = new DestinosService({
    database: crearDb([
      ['FROM itinerarios', [filaItinerario]],
      ['information_schema.COLUMNS', [{ total: 1 }]],
      ['FROM actividades_itinerario', paradas],
    ]),
  });

  const resolucion = await servicio.resolverItinerario(1);

  assert.equal(resolucion.latitudes.length, 2);
  assert.deepEqual(resolucion.latitudes, [10.391049, 4.6374]);
  assert.equal(resolucion.paradas, 1);
});
