const test = require('node:test');
const assert = require('node:assert/strict');

const Database = require('../../src/config/database');
const PaquetesTuristicos = require('../../src/models/PaquetesTuristicos');
const PaquetesTuristicosServices = require('../../src/services/PaquetesTuristicosServices');

const ejecutarOriginal = Database.prototype.ejecutarConsulta;
let almacen = {};
let ultimaSql = '';
let ultimosParametros = [];

const DESTINO = {
  id_destino: 9,
  latitud: 10.391049,
  longitud: -75.479426,
  zona_horaria: 'America/Bogota',
};

function filaDesdeInsert(parametros) {
  return {
    id_paquete: 101,
    nombre: parametros[0],
    descripcion: parametros[1],
    destino_principal: parametros[2],
    tipo_destino: parametros[3],
    precio_base: parametros[4],
    fecha_inicio: parametros[5],
    fecha_fin: parametros[6],
    capacidad_maxima: parametros[7],
    estado: parametros[8],
    id_destino: parametros[9],
    latitud: parametros[10],
    longitud: parametros[11],
    zona_horaria: parametros[12],
    created_at: '2026-06-01 00:00:00',
    updated_at: '2026-06-01 00:00:00',
  };
}

test.before(() => {
  Database.prototype.ejecutarConsulta = async function (sql, parametros = []) {
    ultimaSql = sql;
    ultimosParametros = parametros;

    if (sql.includes('FROM destinos')) {
      return [DESTINO];
    }

    if (sql.startsWith('INSERT INTO paquetes_turisticos')) {
      const fila = filaDesdeInsert(parametros);
      almacen[fila.id_paquete] = fila;
      return { insertId: fila.id_paquete, affectedRows: 1 };
    }

    if (sql.startsWith('SELECT * FROM paquetes_turisticos WHERE id_paquete')) {
      const fila = almacen[parametros[0]];
      return fila ? [fila] : [];
    }

    if (sql.startsWith('SELECT * FROM paquetes_turisticos')) {
      return Object.values(almacen);
    }

    if (sql.startsWith('UPDATE paquetes_turisticos')) {
      const id = parametros[parametros.length - 1];
      if (!almacen[id]) {
        return { affectedRows: 0 };
      }

      almacen[id] = {
        ...almacen[id],
        nombre: parametros[0],
        descripcion: parametros[1],
        destino_principal: parametros[2],
        tipo_destino: parametros[3],
        precio_base: parametros[4],
        fecha_inicio: parametros[5],
        fecha_fin: parametros[6],
        capacidad_maxima: parametros[7],
        estado: parametros[8],
        id_destino: parametros[9],
        latitud: parametros[10],
        longitud: parametros[11],
        zona_horaria: parametros[12],
      };
      return { affectedRows: 1 };
    }

    if (sql.startsWith('DELETE FROM paquetes_turisticos')) {
      const id = parametros[0];
      const existia = Boolean(almacen[id]);
      delete almacen[id];
      return { affectedRows: existia ? 1 : 0 };
    }

    return [];
  };
});

test.after(() => {
  Database.prototype.ejecutarConsulta = ejecutarOriginal;
});

test.beforeEach(() => {
  almacen = {};
  ultimaSql = '';
  ultimosParametros = [];
});

test('crud: toJSON incluye los cuatro campos nuevos de forma aditiva', () => {
  const paquete = new PaquetesTuristicos(
    1,
    'Cartagena',
    'Descripcion',
    'Cartagena',
    'nacional',
    1000,
    '2026-06-01',
    '2026-06-03',
    20,
    'publicado',
    null,
    null,
    9,
    10.391049,
    -75.479426,
    'America/Bogota'
  );

  const json = paquete.toJSON();

  assert.equal(json.id, 1);
  assert.equal(json.nombre, 'Cartagena');
  assert.equal(json.idDestino, 9);
  assert.equal(json.latitud, 10.391049);
  assert.equal(json.longitud, -75.479426);
  assert.equal(json.zonaHoraria, 'America/Bogota');
  assert.ok(Object.keys(json).includes('fechaInicio'));
  assert.ok(Object.keys(json).includes('capacidadMaxima'));
});

test('crud: crear, obtener, actualizar y eliminar siguen funcionando', async () => {
  const servicio = new PaquetesTuristicosServices();

  const creado = await servicio.crearPaqueteTuristico({
    nombre: 'Paquete CRUD',
    descripcion: 'Descripcion',
    destinoPrincipal: 'Cartagena',
    tipoDestino: 'nacional',
    precioBase: 1500000,
    fechaInicio: '2026-06-01',
    fechaFin: '2026-06-03',
    capacidadMaxima: 20,
    estado: 'publicado',
  });

  assert.equal(creado.success, true);
  assert.equal(creado.id, 101);
  assert.equal(almacen[101].zona_horaria, 'auto');

  const obtenido = await servicio.obtenerPaqueteTuristicoPorId(101);
  assert.equal(obtenido.nombre, 'Paquete CRUD');
  assert.equal(obtenido.idDestino, null);
  assert.equal(obtenido.latitud, null);
  assert.equal(obtenido.longitud, null);
  assert.equal(obtenido.zonaHoraria, 'auto');

  const actualizado = await servicio.actualizarPaqueteTuristico(101, {
    nombre: 'Paquete CRUD actualizado',
    descripcion: 'Nueva descripcion',
    destinoPrincipal: 'Cartagena',
    tipoDestino: 'nacional',
    precioBase: 1600000,
    fechaInicio: '2026-06-02',
    fechaFin: '2026-06-05',
    capacidadMaxima: 25,
    estado: 'publicado',
    latitud: 10.391049,
    longitud: -75.479426,
    zonaHoraria: 'America/Bogota',
  });

  assert.equal(actualizado.nombre, 'Paquete CRUD actualizado');
  assert.equal(actualizado.latitud, 10.391049);
  assert.equal(actualizado.longitud, -75.479426);
  assert.equal(actualizado.zonaHoraria, 'America/Bogota');

  const eliminado = await servicio.eliminarPaqueteTuristico(101);
  assert.equal(eliminado, true);
  assert.equal(await servicio.obtenerPaqueteTuristicoPorId(101), null);
});

test('crud: idDestino sincroniza las columnas legacy con el destino', async () => {
  const servicio = new PaquetesTuristicosServices();

  await servicio.crearPaqueteTuristico({
    nombre: 'Paquete con destino',
    descripcion: 'Descripcion',
    destinoPrincipal: 'Cartagena',
    tipoDestino: 'nacional',
    precioBase: 1500000,
    fechaInicio: '2026-06-01',
    fechaFin: '2026-06-03',
    capacidadMaxima: 20,
    estado: 'publicado',
    idDestino: 9,
    latitud: 1,
    longitud: 1,
    zonaHoraria: 'UTC',
  });

  assert.ok(ultimaSql.startsWith('INSERT INTO paquetes_turisticos'));
  assert.equal(ultimosParametros[9], 9);
  assert.equal(ultimosParametros[10], DESTINO.latitud);
  assert.equal(ultimosParametros[11], DESTINO.longitud);
  assert.equal(ultimosParametros[12], DESTINO.zona_horaria);
});

test('crud: valida limites de latitud/longitud al persistir', async () => {
  const servicio = new PaquetesTuristicosServices();

  await assert.rejects(
    () =>
      servicio.crearPaqueteTuristico({
        nombre: 'Paquete invalido',
        descripcion: 'Descripcion',
        destinoPrincipal: 'Cartagena',
        tipoDestino: 'nacional',
        precioBase: 1500000,
        fechaInicio: '2026-06-01',
        fechaFin: '2026-06-03',
        capacidadMaxima: 20,
        estado: 'publicado',
        latitud: 91,
        longitud: -75.479426,
      }),
    (error) => {
      assert.equal(error.codigo, 'VALIDACION');
      assert.equal(error.estadoHttp, 400);
      return true;
    }
  );

  await assert.rejects(
    () =>
      servicio.crearPaqueteTuristico({
        nombre: 'Paquete invalido 2',
        descripcion: 'Descripcion',
        destinoPrincipal: 'Cartagena',
        tipoDestino: 'nacional',
        precioBase: 1500000,
        fechaInicio: '2026-06-01',
        fechaFin: '2026-06-03',
        capacidadMaxima: 20,
        estado: 'publicado',
        latitud: 10,
        longitud: -181,
      }),
    (error) => {
      assert.equal(error.codigo, 'VALIDACION');
      return true;
    }
  );
});
