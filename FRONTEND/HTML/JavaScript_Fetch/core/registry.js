// ==========================================================
// core/registry.js
// Mapa recurso -> modulo de wrappers. Lo usan el enlazador de
// formularios (core/bind.js) y la consola de API para resolver
// "<recurso>.<funcion>" a la funcion exportada.
// ==========================================================

import * as actividades from '../actividades.fetch.js';
import * as alertasContrato from '../alertasContrato.fetch.js';
import * as auth from '../auth.fetch.js';
import * as bitacora from '../bitacora.fetch.js';
import * as catalogo from '../catalogo.fetch.js';
import * as categoriasInteres from '../categoriasInteres.fetch.js';
import * as clienteCategorias from '../clienteCategorias.fetch.js';
import * as clientes from '../clientes.fetch.js';
import * as configuracionNotif from '../configuracionNotif.fetch.js';
import * as contratos from '../contratos.fetch.js';
import * as desempeno from '../desempeno.fetch.js';
import * as encuestas from '../encuestas.fetch.js';
import * as enviosNotificacion from '../enviosNotificacion.fetch.js';
import * as indicadores from '../indicadores.fetch.js';
import * as informesDesempeno from '../informesDesempeno.fetch.js';
import * as informesEnvio from '../informesEnvio.fetch.js';
import * as interacciones from '../interacciones.fetch.js';
import * as itinerarios from '../itinerarios.fetch.js';
import * as modulos from '../modulos.fetch.js';
import * as notificaciones from '../notificaciones.fetch.js';
import * as otrosies from '../otrosies.fetch.js';
import * as pagos from '../pagos.fetch.js';
import * as paquetes from '../paquetes.fetch.js';
import * as pasajeros from '../pasajeros.fetch.js';
import * as permisos from '../permisos.fetch.js';
import * as plantillas from '../plantillas.fetch.js';
import * as pqr from '../pqr.fetch.js';
import * as programaciones from '../programaciones.fetch.js';
import * as proveedores from '../proveedores.fetch.js';
import * as reportes from '../reportes.fetch.js';
import * as reservas from '../reservas.fetch.js';
import * as roles from '../roles.fetch.js';
import * as serviciosPaquete from '../serviciosPaquete.fetch.js';
import * as serviciosProveedor from '../serviciosProveedor.fetch.js';
import * as tokensRecuperacion from '../tokensRecuperacion.fetch.js';
import * as tokensRevocados from '../tokensRevocados.fetch.js';
import * as transportes from '../transportes.fetch.js';
import * as usuarios from '../usuarios.fetch.js';
import * as ventas from '../ventas.fetch.js';
import * as weather from '../weather.fetch.js';

export const REGISTRY = Object.freeze({
  actividades,
  alertasContrato,
  auth,
  bitacora,
  catalogo,
  categoriasInteres,
  clienteCategorias,
  clientes,
  configuracionNotif,
  contratos,
  desempeno,
  encuestas,
  enviosNotificacion,
  indicadores,
  informesDesempeno,
  informesEnvio,
  interacciones,
  itinerarios,
  modulos,
  notificaciones,
  otrosies,
  pagos,
  paquetes,
  pasajeros,
  permisos,
  plantillas,
  pqr,
  programaciones,
  proveedores,
  reportes,
  reservas,
  roles,
  serviciosPaquete,
  serviciosProveedor,
  tokensRecuperacion,
  tokensRevocados,
  transportes,
  usuarios,
  ventas,
  weather,
});

/** resolve('paquetes.listar') -> funcion o null */
export function resolve(id) {
  const [recurso, funcion] = String(id).split('.');
  const modulo = REGISTRY[recurso];
  return modulo && typeof modulo[funcion] === 'function' ? modulo[funcion] : null;
}
