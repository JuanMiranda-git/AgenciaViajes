// ==========================================================
// endpoint-manifest.js
// Inventario de las 191 operaciones del backend (datos, sin logica).
// Fuente: BACKEND/src/config/app.js, BACKEND/src/routes/*.js y
// BACKEND/open_meteo/routes/WeatherRoutes.js (auditoria 2026-12-05).
//
// Cada entrada:
//   id          identificador estable  "<recurso>.<funcion>"
//   group       grupo del ledger (docs/endpoint-coverage.md)
//   method      metodo HTTP
//   path        ruta relativa a la base (main: /api/v1, weather: /api/weather)
//   access      PUBLIC | AUTH | PUBLIC* | "<modulo>:<accion>"
//   wrapper     "<archivo>.fetch.js#<funcion>"
//   ui          pagina principal que dispara la operacion
//   envelope    main | crud | weather   (forma de la respuesta)
//   blob        true cuando la respuesta es un archivo
//   query       parametros de consulta  ["nombre:tipo", ...]
//   body        campos del cuerpo JSON  ["nombre*:tipo", ...]  (* = obligatorio)
//
// Mini-sintaxis de tipo: text (defecto) | int | number | date | datetime |
// time | email | tel | password | textarea | bool | json | ids | a|b|c (lista)
// ==========================================================

const M = 'Management_Dashboard/';

function e(group, id, method, path, access, ui, extra = {}) {
  const [recurso, funcion] = id.split('.');
  return {
    id, group, method, path, access,
    wrapper: `${recurso}.fetch.js#${funcion}`,
    ui, envelope: 'main', blob: false, query: [], body: [],
    ...extra,
  };
}

// Recursos CRUD genericos: 5 operaciones cada uno, cuerpo en camelCase.
function crud(recurso, base, ui, campos) {
  const g = 'CRUD genérico';
  const x = { envelope: 'crud' };
  return [
    e(g, `${recurso}.crear`, 'POST', base, 'PUBLIC*', ui, { ...x, body: campos }),
    e(g, `${recurso}.listar`, 'GET', base, 'PUBLIC*', ui, x),
    e(g, `${recurso}.obtener`, 'GET', `${base}/:id`, 'PUBLIC*', ui, x),
    e(g, `${recurso}.actualizar`, 'PUT', `${base}/:id`, 'PUBLIC*', ui, { ...x, body: campos.map((c) => c.replace('*', '')) }),
    e(g, `${recurso}.eliminar`, 'DELETE', `${base}/:id`, 'PUBLIC*', ui, x),
  ];
}

const PAG = ['page:int', 'limit:int'];
const TIPO_DOC = 'CC|CE|PAS|TI';

export const ENDPOINTS = [
  // ---- 8.2 Publico, autenticacion, catalogo y clima (9) ----
  e('Público, auth, catálogo, clima', 'auth.login', 'POST', '/auth/login', 'PUBLIC', 'Login/login.html',
    { body: ['correo*:email', 'contrasena*:password'] }),
  e('Público, auth, catálogo, clima', 'auth.logout', 'POST', '/auth/logout', 'AUTH', 'todas las areas privadas'),
  e('Público, auth, catálogo, clima', 'auth.recuperar', 'POST', '/auth/recuperar', 'PUBLIC', 'Login/recuperar.html',
    { body: ['correo*:email'] }),
  e('Público, auth, catálogo, clima', 'auth.restablecer', 'POST', '/auth/restablecer', 'PUBLIC', 'Login/restablecer.html',
    { body: ['token*', 'contrasena*:password', 'confirmacion*:password'] }),
  e('Público, auth, catálogo, clima', 'auth.registro', 'POST', '/auth/registro', 'PUBLIC', 'Login/registro.html',
    { body: ['nombre_completo*', `tipo_documento*:${TIPO_DOC}`, 'numero_documento*', 'correo*:email', 'celular*:tel',
      'contrasena*:password', 'confirmacion*:password', 'acepta_tratamiento_datos*:bool'] }),
  e('Público, auth, catálogo, clima', 'catalogo.listarPaquetes', 'GET', '/catalogo/paquetes', 'PUBLIC', 'Main/catalogo.html',
    { query: ['destino', 'tipo:nacional|internacional', 'desde:date', 'hasta:date', 'precioMax:number', ...PAG] }),
  e('Público, auth, catálogo, clima', 'catalogo.obtenerPaquete', 'GET', '/catalogo/paquetes/:id', 'PUBLIC', 'Main/paquete-detalle.html'),
  e('Público, auth, catálogo, clima', 'catalogo.obtenerDisponibilidad', 'GET', '/catalogo/paquetes/:id/disponibilidad', 'PUBLIC', 'Main/paquete-detalle.html'),
  e('Público, auth, catálogo, clima', 'weather.obtenerClima', 'GET', '', 'PUBLIC', 'index.html', {
    envelope: 'weather',
    query: ['latitude*:number', 'longitude*:number', 'timezone', 'startDate:date', 'endDate:date', 'forecastDays:int', 'refresh:bool'],
  }),

  // ---- 8.3 Recursos especializados, parte 1 (54) ----
  e('Reportes', 'reportes.usuarios', 'GET', '/reportes/usuarios', 'usuarios:ver', `${M}auditoria.html`,
    { query: ['rol', 'estado:activo|inactivo'] }),
  e('Reportes', 'reportes.reservas', 'GET', '/reportes/reservas', 'desempeno:ver', `${M}desempeno.html`,
    { query: ['desde:date', 'hasta:date', 'paquete:int', 'estado'] }),
  e('Reportes', 'reportes.proveedores', 'GET', '/reportes/proveedores', 'desempeno:ver', `${M}desempeno.html`,
    { query: ['desde:date', 'hasta:date', 'proveedor:int'] }),

  e('Paquetes', 'paquetes.crear', 'POST', '/paquetes', '/paquetes:crear', `${M}paquetes.html`, {
    body: ['nombre*', 'descripcion*:textarea', 'destino_principal*', 'tipo_destino*:nacional|internacional',
      'precio_base*:number', 'fecha_inicio*:date', 'fecha_fin*:date', 'capacidad_maxima*:int', 'id_destino:int'],
  }),
  e('Paquetes', 'paquetes.listar', 'GET', '/paquetes', '/paquetes:ver', `${M}paquetes.html`,
    { query: ['q', 'estado:borrador|publicado|inactivo', ...PAG] }),
  e('Paquetes', 'paquetes.obtener', 'GET', '/paquetes/:id', '/paquetes:ver', `${M}paquetes.html`),
  e('Paquetes', 'paquetes.actualizar', 'PUT', '/paquetes/:id', '/paquetes:editar', `${M}paquetes.html`, {
    body: ['nombre', 'descripcion:textarea', 'destino_principal', 'tipo_destino:nacional|internacional',
      'precio_base:number', 'fecha_inicio:date', 'fecha_fin:date', 'capacidad_maxima:int', 'id_destino:int'],
  }),
  e('Paquetes', 'paquetes.cambiarEstado', 'PATCH', '/paquetes/:id/estado', '/paquetes:cambiar_estado', `${M}paquetes.html`,
    { body: ['estado*:borrador|publicado|inactivo'] }),
  e('Paquetes', 'paquetes.asociarServicio', 'POST', '/paquetes/:id/servicios', '/paquetes:editar', `${M}paquetes.html`,
    { body: ['tipo*:vuelo|hotel|actividad|traslado|seguro|alimentacion', 'descripcion*', 'precio_incluido*:number', 'id_servicio_proveedor:int'] }),
  e('Paquetes', 'paquetes.eliminarServicio', 'DELETE', '/paquetes/:id/servicios/:idServicio', '/paquetes:editar', `${M}paquetes.html`),
  e('Paquetes', 'paquetes.crearItinerario', 'POST', '/paquetes/:id/itinerarios', '/paquetes:editar', `${M}paquetes.html`,
    { body: ['nombre*', 'descripcion:textarea', 'tipo*:familiar|aventura|romantico|cultural', 'fecha_inicio*:date', 'fecha_fin*:date', 'precio_persona*:number'] }),
  e('Paquetes', 'paquetes.listarTransportes', 'GET', '/paquetes/:id/transportes', '/paquetes:ver', `${M}paquetes.html`),
  e('Paquetes', 'paquetes.programarTransporte', 'POST', '/paquetes/:id/transportes', '/paquetes:editar', `${M}paquetes.html`,
    { body: ['id_transporte*:int', 'fecha_hora_salida*:datetime', 'punto_encuentro*', 'fecha_hora_regreso*:datetime', 'cupos_asignados*:int'] }),

  e('Itinerarios', 'itinerarios.listar', 'GET', '/itinerarios', '/itinerarios:ver', `${M}itinerarios.html`,
    { query: ['paquete:int', 'estado:borrador|activo|inactivo', ...PAG] }),
  e('Itinerarios', 'itinerarios.obtener', 'GET', '/itinerarios/:id', '/itinerarios:ver', `${M}itinerarios.html`),
  e('Itinerarios', 'itinerarios.actualizar', 'PUT', '/itinerarios/:id', '/itinerarios:editar', `${M}itinerarios.html`,
    { body: ['nombre', 'descripcion:textarea', 'tipo:familiar|aventura|romantico|cultural', 'fecha_inicio:date', 'fecha_fin:date', 'precio_persona:number'] }),
  e('Itinerarios', 'itinerarios.cambiarEstado', 'PATCH', '/itinerarios/:id/estado', '/itinerarios:cambiar_estado', `${M}itinerarios.html`,
    { body: ['estado*:borrador|activo|inactivo'] }),
  e('Itinerarios', 'itinerarios.agregarActividad', 'POST', '/itinerarios/:id/actividades', '/itinerarios:editar', `${M}itinerarios.html`,
    { body: ['dia*:int', 'hora_inicio*:time', 'hora_fin*:time', 'actividad*', 'lugar', 'id_servicio_proveedor:int'] }),

  e('Actividades de itinerario', 'actividades.actualizar', 'PUT', '/actividades-itinerario/:id', '/itinerarios:editar', `${M}itinerarios.html`,
    { body: ['dia:int', 'hora_inicio:time', 'hora_fin:time', 'actividad', 'lugar', 'id_servicio_proveedor:int'] }),
  e('Actividades de itinerario', 'actividades.eliminar', 'DELETE', '/actividades-itinerario/:id', '/itinerarios:editar', `${M}itinerarios.html`),

  e('Proveedores', 'proveedores.crear', 'POST', '/proveedores', 'proveedores:crear', `${M}proveedores.html`,
    { body: ['nombre*', 'nit*', 'tipo*', 'rnt', 'contacto_nombre', 'telefono*:tel', 'correo*:email', 'direccion', 'ciudad'] }),
  e('Proveedores', 'proveedores.listar', 'GET', '/proveedores', 'proveedores:ver', `${M}proveedores.html`,
    { query: ['q', 'tipo', 'estado:activo|inactivo', ...PAG] }),
  e('Proveedores', 'proveedores.obtener', 'GET', '/proveedores/:id', 'proveedores:ver', `${M}proveedores.html`),
  e('Proveedores', 'proveedores.actualizar', 'PUT', '/proveedores/:id', 'proveedores:editar', `${M}proveedores.html`,
    { body: ['nombre*', 'nit*', 'tipo*', 'rnt', 'contacto_nombre', 'telefono*:tel', 'correo*:email', 'direccion', 'ciudad'] }),
  e('Proveedores', 'proveedores.cambiarEstado', 'PATCH', '/proveedores/:id/estado', 'proveedores:cambiar_estado', `${M}proveedores.html`,
    { body: ['estado*:activo|inactivo'] }),
  e('Proveedores', 'proveedores.listarServicios', 'GET', '/proveedores/:id/servicios', 'proveedores:ver', `${M}proveedores.html`),
  e('Proveedores', 'proveedores.crearServicio', 'POST', '/proveedores/:id/servicios', 'proveedores:crear', `${M}proveedores.html`,
    { body: ['nombre*', 'tipo*', 'tarifa:number', 'unidad'] }),

  e('Servicios de proveedor', 'serviciosProveedor.actualizar', 'PUT', '/servicios-proveedor/:id', 'proveedores:editar', `${M}proveedores.html`,
    { body: ['nombre*', 'tipo*', 'tarifa:number', 'unidad'] }),
  e('Servicios de proveedor', 'serviciosProveedor.cambiarEstado', 'PATCH', '/servicios-proveedor/:id/estado', 'proveedores:cambiar_estado', `${M}proveedores.html`,
    { body: ['estado*:activo|inactivo'] }),

  e('Contratos', 'contratos.crear', 'POST', '/contratos', 'contratos:crear', `${M}contratos.html`,
    { body: ['id_proveedor*:int', 'fecha_inicio*:date', 'fecha_fin*:date', 'condiciones*:textarea', 'valor_pactado:number', 'documento_url', 'estado:en_ejecucion|finalizado|terminado_anticipadamente'] }),
  e('Contratos', 'contratos.listar', 'GET', '/contratos', 'contratos:ver', `${M}contratos.html`,
    { query: ['proveedor:int', 'estado:en_ejecucion|finalizado|terminado_anticipadamente', 'desde:date', 'hasta:date', ...PAG] }),
  e('Contratos', 'contratos.porVencer', 'GET', '/contratos/por-vencer', 'contratos:ver', `${M}contratos.html`,
    { query: ['dias:int'] }),
  e('Contratos', 'contratos.obtener', 'GET', '/contratos/:id', 'contratos:ver', `${M}contratos.html`),
  e('Contratos', 'contratos.actualizar', 'PUT', '/contratos/:id', 'contratos:editar', `${M}contratos.html`,
    { body: ['fecha_inicio*:date', 'fecha_fin*:date', 'condiciones*:textarea', 'valor_pactado:number', 'documento_url', 'estado:en_ejecucion|finalizado|terminado_anticipadamente'] }),
  e('Contratos', 'contratos.registrarOtrosi', 'POST', '/contratos/:id/otrosies', 'contratos:editar', `${M}contratos.html`,
    { body: ['fecha*:date', 'descripcion*:textarea', 'nueva_fecha_fin:date', 'documento_url'] }),

  e('Transportes', 'transportes.crear', 'POST', '/transportes', 'transportes:crear', `${M}transporte.html`,
    { body: ['id_proveedor*:int', 'tipo_vehiculo*', 'placa_o_codigo*', 'capacidad*:int', 'disponibilidad:bool'] }),
  e('Transportes', 'transportes.listar', 'GET', '/transportes', 'transportes:ver', `${M}transporte.html`,
    { query: ['tipo', 'disponibilidad', 'proveedor:int', ...PAG] }),
  e('Transportes', 'transportes.obtener', 'GET', '/transportes/:id', 'transportes:ver', `${M}transporte.html`),
  e('Transportes', 'transportes.actualizar', 'PUT', '/transportes/:id', 'transportes:editar', `${M}transporte.html`,
    { body: ['tipo_vehiculo*', 'placa_o_codigo*', 'capacidad*:int', 'disponibilidad:bool'] }),
  e('Transportes', 'transportes.cambiarEstado', 'PATCH', '/transportes/:id/estado', 'transportes:cambiar_estado', `${M}transporte.html`,
    { body: ['estado*:activo|inactivo'] }),

  e('Reservas', 'reservas.crear', 'POST', '/reservas', 'reservas:crear', `${M}reservas.html`,
    { body: ['id_cliente*:int', 'id_paquete*:int', 'id_programacion:int', 'documentacion_completa:bool', 'pasajeros*:json'] }),
  e('Reservas', 'reservas.listar', 'GET', '/reservas', 'reservas:ver', `${M}reservas.html`,
    { query: ['desde:date', 'hasta:date', 'estado:pendiente|confirmada|cancelada|completada', 'destino', 'cliente:int', ...PAG] }),
  e('Reservas', 'reservas.obtener', 'GET', '/reservas/:id', 'reservas:ver', `${M}reservas.html`),
  e('Reservas', 'reservas.confirmar', 'PATCH', '/reservas/:id/confirmacion', 'reservas:cambiar_estado', `${M}reservas.html`),
  e('Reservas', 'reservas.actualizar', 'PUT', '/reservas/:id', 'reservas:editar', `${M}reservas.html`,
    { body: ['id_programacion:int', 'documentacion_completa:bool', 'pasajeros:json'] }),
  e('Reservas', 'reservas.cancelar', 'PATCH', '/reservas/:id/cancelacion', 'reservas:cambiar_estado', `${M}reservas.html`,
    { body: ['motivo_cancelacion*:textarea'] }),
  e('Reservas', 'reservas.descargarInforme', 'GET', '/reservas/:id/informe.pdf', 'reservas:ver', `${M}reservas.html`, { blob: true }),
  e('Reservas', 'reservas.enviarVoucher', 'POST', '/reservas/:id/voucher/envio', 'reservas:ver', `${M}reservas.html`),

  e('Ventas', 'ventas.crear', 'POST', '/ventas', 'ventas:crear', `${M}ventas-pagos.html`,
    { body: ['id_reserva*:int', 'monto:number'] }),
  e('Ventas', 'ventas.listar', 'GET', '/ventas', 'ventas:ver', `${M}ventas-pagos.html`,
    { query: ['desde:date', 'hasta:date', 'estado', 'metodo:tarjeta|transferencia|efectivo', ...PAG] }),
  e('Ventas', 'ventas.obtener', 'GET', '/ventas/:id', 'ventas:ver', `${M}ventas-pagos.html`),
  e('Ventas', 'ventas.registrarPago', 'POST', '/ventas/:id/pagos', 'ventas:crear', `${M}ventas-pagos.html`,
    { body: ['metodo*:tarjeta|transferencia|efectivo', 'valor*:number', 'referencia', 'resultado*:aprobado|rechazado', 'motivo_rechazo', 'comprobante_numero'] }),
  e('Ventas', 'ventas.anular', 'PATCH', '/ventas/:id/anulacion', 'ventas:cambiar_estado', `${M}ventas-pagos.html`,
    { body: ['motivo_anulacion*:textarea'] }),
  e('Ventas', 'ventas.descargarComprobante', 'GET', '/ventas/:id/comprobante.pdf', 'ventas:ver', `${M}ventas-pagos.html`, { blob: true }),

  // ---- 8.4 Recursos especializados, parte 2 (48) ----
  e('Clientes', 'clientes.obtenerPropio', 'GET', '/clientes/me', 'AUTH', 'Personal_Dashboard/perfil.html'),
  e('Clientes', 'clientes.actualizarPropio', 'PUT', '/clientes/me', 'AUTH', 'Personal_Dashboard/perfil.html',
    { body: ['nombre_completo', 'correo:email', 'celular:tel', 'fecha_nacimiento:date', 'ciudad', 'preferencias:textarea', 'acepta_tratamiento_datos:bool'] }),
  e('Clientes', 'clientes.obtenerPropiasReservas', 'GET', '/clientes/me/reservas', 'AUTH', 'Personal_Dashboard/reservas.html'),
  e('Clientes', 'clientes.obtenerPropiosPqr', 'GET', '/clientes/me/pqr', 'AUTH', 'Personal_Dashboard/pqr.html'),
  e('Clientes', 'clientes.crear', 'POST', '/clientes', 'clientes:crear', `${M}clientes.html`,
    { body: [`tipo_documento*:${TIPO_DOC}`, 'numero_documento*', 'nombre_completo*', 'correo*:email', 'celular:tel',
      'fecha_nacimiento:date', 'ciudad', 'preferencias:textarea', 'acepta_tratamiento_datos:bool', 'id_usuario:int'] }),
  e('Clientes', 'clientes.listar', 'GET', '/clientes', 'clientes:ver', `${M}clientes.html`,
    { query: ['q', 'categoria:int', ...PAG] }),
  e('Clientes', 'clientes.obtener', 'GET', '/clientes/:id', 'clientes:ver', `${M}clientes.html`),
  e('Clientes', 'clientes.actualizar', 'PUT', '/clientes/:id', 'clientes:editar', `${M}clientes.html`,
    { body: ['nombre_completo', 'correo:email', 'celular:tel', 'fecha_nacimiento:date', 'ciudad', 'preferencias:textarea', 'acepta_tratamiento_datos:bool'] }),
  e('Clientes', 'clientes.historial', 'GET', '/clientes/:id/historial', 'clientes:ver', `${M}clientes.html`),
  e('Clientes', 'clientes.registrarInteraccion', 'POST', '/clientes/:id/interacciones', 'clientes:editar', `${M}clientes.html`,
    { body: ['tipo*:llamada|correo|reunion|encuesta|whatsapp', 'descripcion*:textarea', 'resultado', 'fecha_hora:datetime'] }),
  e('Clientes', 'clientes.setCategorias', 'PUT', '/clientes/:id/categorias', 'clientes:editar', `${M}clientes.html`,
    { body: ['categorias*:ids'] }),

  e('Cliente-categorías', 'clienteCategorias.crear', 'POST', '/cliente-categorias', 'PUBLIC*', `${M}clientes.html`,
    { envelope: 'crud', body: ['idCliente*:int', 'idCategoria*:int'] }),
  e('Cliente-categorías', 'clienteCategorias.listar', 'GET', '/cliente-categorias', 'PUBLIC*', `${M}clientes.html`, { envelope: 'crud' }),
  e('Cliente-categorías', 'clienteCategorias.obtener', 'GET', '/cliente-categorias/:idCliente/:idCategoria', 'PUBLIC*', `${M}clientes.html`, { envelope: 'crud' }),
  e('Cliente-categorías', 'clienteCategorias.eliminar', 'DELETE', '/cliente-categorias/:idCliente/:idCategoria', 'PUBLIC*', `${M}clientes.html`, { envelope: 'crud' }),

  e('PQR', 'pqr.crear', 'POST', '/pqr', 'AUTH', 'Personal_Dashboard/pqr.html',
    { body: ['tipo*:peticion|queja|reclamo|sugerencia', 'descripcion*:textarea', 'id_reserva:int', 'id_cliente:int'] }),
  e('PQR', 'pqr.listar', 'GET', '/pqr', 'pqr:ver', `${M}pqr.html`,
    { query: ['estado:radicada|en_tramite|respondida|cerrada', 'tipo:peticion|queja|reclamo|sugerencia', ...PAG] }),
  e('PQR', 'pqr.responder', 'PATCH', '/pqr/:id/respuesta', 'pqr:editar', `${M}pqr.html`,
    { body: ['respuesta*:textarea'] }),
  e('PQR', 'pqr.cerrar', 'PATCH', '/pqr/:id/cierre', 'pqr:editar', `${M}pqr.html`),

  e('Categorías de interés', 'categoriasInteres.listar', 'GET', '/categorias-interes', 'clientes:ver', `${M}clientes.html`),
  e('Categorías de interés', 'categoriasInteres.crear', 'POST', '/categorias-interes', 'clientes:crear', `${M}clientes.html`,
    { body: ['nombre*'] }),

  e('Notificaciones', 'notificaciones.obtenerConfiguracion', 'GET', '/notificaciones/configuracion', 'notificaciones:ver', `${M}notificaciones.html`),
  e('Notificaciones', 'notificaciones.actualizarConfiguracion', 'PUT', '/notificaciones/configuracion', 'notificaciones:editar', `${M}notificaciones.html`,
    { body: ['notificaciones_globales*:bool'] }),
  e('Notificaciones', 'notificaciones.listarPlantillas', 'GET', '/notificaciones/plantillas', 'notificaciones:ver', `${M}notificaciones.html`),
  e('Notificaciones', 'notificaciones.actualizarPlantilla', 'PUT', '/notificaciones/plantillas/:tipo', 'notificaciones:editar', `${M}notificaciones.html`,
    { body: ['asunto', 'cuerpo_html:textarea', 'activa:bool'] }),

  e('Envíos de notificación', 'enviosNotificacion.listar', 'GET', '/envios-notificacion', 'notificaciones:ver', `${M}notificaciones.html`,
    { query: ['estado:enviado|fallido|pendiente', 'tipo:confirmacion|recordatorio|cambio|cancelacion', ...PAG] }),
  e('Envíos de notificación', 'enviosNotificacion.reenviar', 'POST', '/envios-notificacion/:id/reenvio', 'notificaciones:editar', `${M}notificaciones.html`),

  e('Desempeño', 'desempeno.retroalimentacion', 'GET', '/desempeno/retroalimentacion', 'desempeno:ver', `${M}desempeno.html`,
    { query: ['desde:date', 'hasta:date', 'categoria', 'paquete:int', ...PAG] }),
  e('Desempeño', 'desempeno.generarInforme', 'POST', '/desempeno/informes', 'desempeno:crear', `${M}desempeno.html`,
    { body: ['tipo*', 'periodo_inicio*:date', 'periodo_fin*:date', 'recomendaciones:textarea', 'parametros:json'] }),
  e('Desempeño', 'desempeno.obtenerInforme', 'GET', '/desempeno/informes/:id', 'desempeno:ver', `${M}desempeno.html`,
    { query: ['formato'] }),
  e('Desempeño', 'desempeno.enviarInforme', 'POST', '/desempeno/informes/:id/envio', 'desempeno:ver', `${M}desempeno.html`,
    { body: ['correo:email'] }),

  e('Encuestas', 'encuestas.listarPendientes', 'GET', '/encuestas/pendientes', 'desempeno:ver', `${M}desempeno.html`, { query: PAG }),
  e('Encuestas', 'encuestas.crear', 'POST', '/encuestas', 'AUTH', 'Personal_Dashboard/encuestas.html',
    { body: ['id_reserva*:int', 'id_cliente*:int', 'calificacion*:int', 'comentario:textarea'] }),
  e('Encuestas', 'encuestas.categorizar', 'PATCH', '/encuestas/:id/categoria', 'desempeno:editar', `${M}desempeno.html`,
    { body: ['categoria*'] }),

  e('Indicadores', 'indicadores.obtener', 'GET', '/indicadores', 'desempeno:ver', `${M}index.html`,
    { query: ['periodo', 'desde:date', 'hasta:date'] }),

  e('Roles', 'roles.crear', 'POST', '/roles', 'roles:crear', `${M}roles-permisos.html`,
    { body: ['nombre*'] }),
  e('Roles', 'roles.listar', 'GET', '/roles', 'roles:ver', `${M}roles-permisos.html`,
    { query: ['q', 'estado:activo|inactivo', ...PAG] }),
  e('Roles', 'roles.obtener', 'GET', '/roles/:id', 'roles:ver', `${M}roles-permisos.html`),
  e('Roles', 'roles.actualizar', 'PUT', '/roles/:id', 'roles:editar', `${M}roles-permisos.html`,
    { body: ['nombre', 'descripcion:textarea', 'estado:activo|inactivo'] }),
  e('Roles', 'roles.cambiarEstado', 'PATCH', '/roles/:id/estado', 'roles:cambiar_estado', `${M}roles-permisos.html`,
    { body: ['estado*:activo|inactivo'] }),
  e('Roles', 'roles.asignarModulo', 'POST', '/roles/:id/modulos', 'roles:editar', `${M}roles-permisos.html`,
    { body: ['id_modulo*:int', 'puede_ver:bool', 'puede_crear:bool', 'puede_editar:bool', 'puede_cambiar_estado:bool'] }),
  e('Roles', 'roles.listarModulos', 'GET', '/roles/:id/modulos', 'roles:ver', `${M}roles-permisos.html`),
  e('Roles', 'roles.retirarModulo', 'DELETE', '/roles/:id/modulos/:idModulo', 'roles:editar', `${M}roles-permisos.html`),

  e('Usuarios', 'usuarios.crear', 'POST', '/usuarios', 'usuarios:crear', `${M}usuarios.html`,
    { body: ['nombre_completo*', 'correo*:email', 'contrasena*:password', 'id_rol*:int'] }),
  e('Usuarios', 'usuarios.listar', 'GET', '/usuarios', 'usuarios:ver', `${M}usuarios.html`,
    { query: ['q', 'estado:activo|inactivo', 'rol', ...PAG] }),
  e('Usuarios', 'usuarios.obtener', 'GET', '/usuarios/:id', 'usuarios:ver', `${M}usuarios.html`),
  e('Usuarios', 'usuarios.actualizar', 'PUT', '/usuarios/:id', 'usuarios:editar', `${M}usuarios.html`,
    { body: ['nombre_completo', 'correo:email', 'id_rol:int'] }),
  e('Usuarios', 'usuarios.cambiarEstado', 'PATCH', '/usuarios/:id/estado', 'usuarios:cambiar_estado', `${M}usuarios.html`,
    { body: ['estado*:activo|inactivo', 'observacion:textarea'] }),

  // ---- 8.5 CRUD generico (16 x 5 = 80) ----
  ...crud('serviciosPaquete', '/servicios-paquete', `${M}paquetes.html`,
    ['idPaquete*:int', 'tipo*:vuelo|hotel|actividad|traslado|seguro|alimentacion', 'idServicioProveedor:int', 'descripcion*', 'precioIncluido*:number']),
  ...crud('otrosies', '/otrosies', `${M}contratos.html`,
    ['idContrato*:int', 'numero*:int', 'fecha*:date', 'descripcion*:textarea', 'nuevaFechaFin:date', 'documentoUrl']),
  ...crud('alertasContrato', '/alertas-contrato', `${M}contratos.html`,
    ['idContrato*:int', 'tipo*', 'mensaje*:textarea', 'fechaAlerta*:date', 'enviada:bool', 'leida:bool']),
  ...crud('programaciones', '/programaciones-transporte', `${M}transporte.html`,
    ['idTransporte*:int', 'idPaquete*:int', 'fechaHoraSalida*:datetime', 'puntoEncuentro*', 'fechaHoraRegreso*:datetime', 'cuposAsignados*:int']),
  ...crud('pasajeros', '/pasajeros', `${M}reservas.html`,
    ['idReserva*:int', 'nombreCompleto*', `tipoDocumento*:${TIPO_DOC}`, 'numeroDocumento*', 'fechaNacimiento:date', 'telefono:tel', 'esPrincipal:bool']),
  ...crud('pagos', '/pagos', `${M}ventas-pagos.html`,
    ['idVenta*:int', 'metodo*:tarjeta|transferencia|efectivo', 'valor*:number', 'referencia', 'resultado*:aprobado|rechazado', 'motivoRechazo', 'comprobanteNumero', 'fecha:datetime']),
  ...crud('interacciones', '/interacciones', `${M}clientes.html`,
    ['idCliente*:int', 'idUsuario:int', 'tipo*:llamada|correo|reunion|encuesta|whatsapp', 'descripcion*:textarea', 'resultado', 'fechaHora:datetime']),
  ...crud('plantillas', '/plantillas-notificacion', `${M}notificaciones.html`,
    ['tipo*:confirmacion|recordatorio|cambio|cancelacion', 'asunto*', 'cuerpoHtml*:textarea', 'activa:bool']),
  ...crud('configuracionNotif', '/configuracion-notificaciones', `${M}notificaciones.html`,
    ['notificacionesGlobales*:bool']),
  ...crud('informesEnvio', '/informes-envio', `${M}notificaciones.html`,
    ['idInforme*:int', 'correo*:email', 'fechaEnvio:datetime', 'estado', 'error:textarea']),
  ...crud('informesDesempeno', '/informes-desempeno', `${M}desempeno.html`,
    ['titulo*', 'periodoInicio*:date', 'periodoFin*:date', 'metricas:json', 'recomendaciones:textarea', 'idUsuario:int', 'fechaGeneracion:datetime']),
  ...crud('modulos', '/modulos', `${M}roles-permisos.html`,
    ['nombre*', 'ruta*', 'estado:activo|inactivo']),
  ...crud('permisos', '/permisos', `${M}roles-permisos.html`,
    ['idRol*:int', 'idModulo*:int', 'puedeVer:bool', 'puedeCrear:bool', 'puedeEditar:bool', 'puedeCambiarEstado:bool', 'estado:activo|inactivo']),
  ...crud('bitacora', '/bitacora', `${M}auditoria.html`,
    ['idUsuario:int', 'tablaAfectada*', 'idRegistro:int', 'accion*:CREATE|UPDATE|DELETE|LOGIN|LOGOUT', 'descripcion:textarea', 'fechaHora:datetime']),
  ...crud('tokensRecuperacion', '/tokens-recuperacion', `${M}auditoria.html`,
    ['idUsuario*:int', 'tokenHash*', 'expiraEn*:datetime', 'usado:bool']),
  ...crud('tokensRevocados', '/tokens-revocados', `${M}auditoria.html`,
    ['jti*', 'idUsuario*:int', 'expiraEn*:datetime']),
];

// Totales esperados por la auditoria (seccion 8.7 del plan).
export const TOTAL_ESPERADO = 191;
