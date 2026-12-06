# Endpoint coverage

Generated from `HTML/JavaScript_Fetch/endpoint-manifest.js`. Check it with `node tools/verify-coverage.mjs`.

**191 / 191 operations.** Every operation has a wrapper and a business screen. The admin API console (`Management_Dashboard/api-console.html`) can also run each one.

| Group | Operations |
|---|---|
| Público, auth, catálogo, clima | 9 |
| Reportes | 3 |
| Paquetes | 10 |
| Itinerarios | 5 |
| Actividades de itinerario | 2 |
| Proveedores | 7 |
| Servicios de proveedor | 2 |
| Contratos | 6 |
| Transportes | 5 |
| Reservas | 8 |
| Ventas | 6 |
| Clientes | 11 |
| Cliente-categorías | 4 |
| PQR | 4 |
| Categorías de interés | 2 |
| Notificaciones | 4 |
| Envíos de notificación | 2 |
| Desempeño | 4 |
| Encuestas | 3 |
| Indicadores | 1 |
| Roles | 8 |
| Usuarios | 5 |
| CRUD genérico | 80 |

## Público, auth, catálogo, clima

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 1 | POST | `/api/v1/auth/login` | PUBLIC | `auth.fetch.js#login` | Login/login.html |
| 2 | POST | `/api/v1/auth/logout` | AUTH | `auth.fetch.js#logout` | todas las areas privadas |
| 3 | POST | `/api/v1/auth/recuperar` | PUBLIC | `auth.fetch.js#recuperar` | Login/recuperar.html |
| 4 | POST | `/api/v1/auth/restablecer` | PUBLIC | `auth.fetch.js#restablecer` | Login/restablecer.html |
| 5 | POST | `/api/v1/auth/registro` | PUBLIC | `auth.fetch.js#registro` | Login/registro.html |
| 6 | GET | `/api/v1/catalogo/paquetes` | PUBLIC | `catalogo.fetch.js#listarPaquetes` | Main/catalogo.html |
| 7 | GET | `/api/v1/catalogo/paquetes/:id` | PUBLIC | `catalogo.fetch.js#obtenerPaquete` | Main/paquete-detalle.html |
| 8 | GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | PUBLIC | `catalogo.fetch.js#obtenerDisponibilidad` | Main/paquete-detalle.html |
| 9 | GET | `/api/weather` | PUBLIC | `weather.fetch.js#obtenerClima` | index.html |

## Reportes

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 10 | GET | `/api/v1/reportes/usuarios` | usuarios:ver | `reportes.fetch.js#usuarios` | Management_Dashboard/auditoria.html |
| 11 | GET | `/api/v1/reportes/reservas` | desempeno:ver | `reportes.fetch.js#reservas` | Management_Dashboard/desempeno.html |
| 12 | GET | `/api/v1/reportes/proveedores` | desempeno:ver | `reportes.fetch.js#proveedores` | Management_Dashboard/desempeno.html |

## Paquetes

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 13 | POST | `/api/v1/paquetes` | /paquetes:crear | `paquetes.fetch.js#crear` | Management_Dashboard/paquetes.html |
| 14 | GET | `/api/v1/paquetes` | /paquetes:ver | `paquetes.fetch.js#listar` | Management_Dashboard/paquetes.html |
| 15 | GET | `/api/v1/paquetes/:id` | /paquetes:ver | `paquetes.fetch.js#obtener` | Management_Dashboard/paquetes.html |
| 16 | PUT | `/api/v1/paquetes/:id` | /paquetes:editar | `paquetes.fetch.js#actualizar` | Management_Dashboard/paquetes.html |
| 17 | PATCH | `/api/v1/paquetes/:id/estado` | /paquetes:cambiar_estado | `paquetes.fetch.js#cambiarEstado` | Management_Dashboard/paquetes.html |
| 18 | POST | `/api/v1/paquetes/:id/servicios` | /paquetes:editar | `paquetes.fetch.js#asociarServicio` | Management_Dashboard/paquetes.html |
| 19 | DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | /paquetes:editar | `paquetes.fetch.js#eliminarServicio` | Management_Dashboard/paquetes.html |
| 20 | POST | `/api/v1/paquetes/:id/itinerarios` | /paquetes:editar | `paquetes.fetch.js#crearItinerario` | Management_Dashboard/paquetes.html |
| 21 | GET | `/api/v1/paquetes/:id/transportes` | /paquetes:ver | `paquetes.fetch.js#listarTransportes` | Management_Dashboard/paquetes.html |
| 22 | POST | `/api/v1/paquetes/:id/transportes` | /paquetes:editar | `paquetes.fetch.js#programarTransporte` | Management_Dashboard/paquetes.html |

## Itinerarios

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 23 | GET | `/api/v1/itinerarios` | /itinerarios:ver | `itinerarios.fetch.js#listar` | Management_Dashboard/itinerarios.html |
| 24 | GET | `/api/v1/itinerarios/:id` | /itinerarios:ver | `itinerarios.fetch.js#obtener` | Management_Dashboard/itinerarios.html |
| 25 | PUT | `/api/v1/itinerarios/:id` | /itinerarios:editar | `itinerarios.fetch.js#actualizar` | Management_Dashboard/itinerarios.html |
| 26 | PATCH | `/api/v1/itinerarios/:id/estado` | /itinerarios:cambiar_estado | `itinerarios.fetch.js#cambiarEstado` | Management_Dashboard/itinerarios.html |
| 27 | POST | `/api/v1/itinerarios/:id/actividades` | /itinerarios:editar | `itinerarios.fetch.js#agregarActividad` | Management_Dashboard/itinerarios.html |

## Actividades de itinerario

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 28 | PUT | `/api/v1/actividades-itinerario/:id` | /itinerarios:editar | `actividades.fetch.js#actualizar` | Management_Dashboard/itinerarios.html |
| 29 | DELETE | `/api/v1/actividades-itinerario/:id` | /itinerarios:editar | `actividades.fetch.js#eliminar` | Management_Dashboard/itinerarios.html |

## Proveedores

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 30 | POST | `/api/v1/proveedores` | proveedores:crear | `proveedores.fetch.js#crear` | Management_Dashboard/proveedores.html |
| 31 | GET | `/api/v1/proveedores` | proveedores:ver | `proveedores.fetch.js#listar` | Management_Dashboard/proveedores.html |
| 32 | GET | `/api/v1/proveedores/:id` | proveedores:ver | `proveedores.fetch.js#obtener` | Management_Dashboard/proveedores.html |
| 33 | PUT | `/api/v1/proveedores/:id` | proveedores:editar | `proveedores.fetch.js#actualizar` | Management_Dashboard/proveedores.html |
| 34 | PATCH | `/api/v1/proveedores/:id/estado` | proveedores:cambiar_estado | `proveedores.fetch.js#cambiarEstado` | Management_Dashboard/proveedores.html |
| 35 | GET | `/api/v1/proveedores/:id/servicios` | proveedores:ver | `proveedores.fetch.js#listarServicios` | Management_Dashboard/proveedores.html |
| 36 | POST | `/api/v1/proveedores/:id/servicios` | proveedores:crear | `proveedores.fetch.js#crearServicio` | Management_Dashboard/proveedores.html |

## Servicios de proveedor

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 37 | PUT | `/api/v1/servicios-proveedor/:id` | proveedores:editar | `serviciosProveedor.fetch.js#actualizar` | Management_Dashboard/proveedores.html |
| 38 | PATCH | `/api/v1/servicios-proveedor/:id/estado` | proveedores:cambiar_estado | `serviciosProveedor.fetch.js#cambiarEstado` | Management_Dashboard/proveedores.html |

## Contratos

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 39 | POST | `/api/v1/contratos` | contratos:crear | `contratos.fetch.js#crear` | Management_Dashboard/contratos.html |
| 40 | GET | `/api/v1/contratos` | contratos:ver | `contratos.fetch.js#listar` | Management_Dashboard/contratos.html |
| 41 | GET | `/api/v1/contratos/por-vencer` | contratos:ver | `contratos.fetch.js#porVencer` | Management_Dashboard/contratos.html |
| 42 | GET | `/api/v1/contratos/:id` | contratos:ver | `contratos.fetch.js#obtener` | Management_Dashboard/contratos.html |
| 43 | PUT | `/api/v1/contratos/:id` | contratos:editar | `contratos.fetch.js#actualizar` | Management_Dashboard/contratos.html |
| 44 | POST | `/api/v1/contratos/:id/otrosies` | contratos:editar | `contratos.fetch.js#registrarOtrosi` | Management_Dashboard/contratos.html |

## Transportes

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 45 | POST | `/api/v1/transportes` | transportes:crear | `transportes.fetch.js#crear` | Management_Dashboard/transporte.html |
| 46 | GET | `/api/v1/transportes` | transportes:ver | `transportes.fetch.js#listar` | Management_Dashboard/transporte.html |
| 47 | GET | `/api/v1/transportes/:id` | transportes:ver | `transportes.fetch.js#obtener` | Management_Dashboard/transporte.html |
| 48 | PUT | `/api/v1/transportes/:id` | transportes:editar | `transportes.fetch.js#actualizar` | Management_Dashboard/transporte.html |
| 49 | PATCH | `/api/v1/transportes/:id/estado` | transportes:cambiar_estado | `transportes.fetch.js#cambiarEstado` | Management_Dashboard/transporte.html |

## Reservas

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 50 | POST | `/api/v1/reservas` | reservas:crear | `reservas.fetch.js#crear` | Management_Dashboard/reservas.html |
| 51 | GET | `/api/v1/reservas` | reservas:ver | `reservas.fetch.js#listar` | Management_Dashboard/reservas.html |
| 52 | GET | `/api/v1/reservas/:id` | reservas:ver | `reservas.fetch.js#obtener` | Management_Dashboard/reservas.html |
| 53 | PATCH | `/api/v1/reservas/:id/confirmacion` | reservas:cambiar_estado | `reservas.fetch.js#confirmar` | Management_Dashboard/reservas.html |
| 54 | PUT | `/api/v1/reservas/:id` | reservas:editar | `reservas.fetch.js#actualizar` | Management_Dashboard/reservas.html |
| 55 | PATCH | `/api/v1/reservas/:id/cancelacion` | reservas:cambiar_estado | `reservas.fetch.js#cancelar` | Management_Dashboard/reservas.html |
| 56 | GET | `/api/v1/reservas/:id/informe.pdf` | reservas:ver | `reservas.fetch.js#descargarInforme` | Management_Dashboard/reservas.html |
| 57 | POST | `/api/v1/reservas/:id/voucher/envio` | reservas:ver | `reservas.fetch.js#enviarVoucher` | Management_Dashboard/reservas.html |

## Ventas

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 58 | POST | `/api/v1/ventas` | ventas:crear | `ventas.fetch.js#crear` | Management_Dashboard/ventas-pagos.html |
| 59 | GET | `/api/v1/ventas` | ventas:ver | `ventas.fetch.js#listar` | Management_Dashboard/ventas-pagos.html |
| 60 | GET | `/api/v1/ventas/:id` | ventas:ver | `ventas.fetch.js#obtener` | Management_Dashboard/ventas-pagos.html |
| 61 | POST | `/api/v1/ventas/:id/pagos` | ventas:crear | `ventas.fetch.js#registrarPago` | Management_Dashboard/ventas-pagos.html |
| 62 | PATCH | `/api/v1/ventas/:id/anulacion` | ventas:cambiar_estado | `ventas.fetch.js#anular` | Management_Dashboard/ventas-pagos.html |
| 63 | GET | `/api/v1/ventas/:id/comprobante.pdf` | ventas:ver | `ventas.fetch.js#descargarComprobante` | Management_Dashboard/ventas-pagos.html |

## Clientes

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 64 | GET | `/api/v1/clientes/me` | AUTH | `clientes.fetch.js#obtenerPropio` | Personal_Dashboard/perfil.html |
| 65 | PUT | `/api/v1/clientes/me` | AUTH | `clientes.fetch.js#actualizarPropio` | Personal_Dashboard/perfil.html |
| 66 | GET | `/api/v1/clientes/me/reservas` | AUTH | `clientes.fetch.js#obtenerPropiasReservas` | Personal_Dashboard/reservas.html |
| 67 | GET | `/api/v1/clientes/me/pqr` | AUTH | `clientes.fetch.js#obtenerPropiosPqr` | Personal_Dashboard/pqr.html |
| 68 | POST | `/api/v1/clientes` | clientes:crear | `clientes.fetch.js#crear` | Management_Dashboard/clientes.html |
| 69 | GET | `/api/v1/clientes` | clientes:ver | `clientes.fetch.js#listar` | Management_Dashboard/clientes.html |
| 70 | GET | `/api/v1/clientes/:id` | clientes:ver | `clientes.fetch.js#obtener` | Management_Dashboard/clientes.html |
| 71 | PUT | `/api/v1/clientes/:id` | clientes:editar | `clientes.fetch.js#actualizar` | Management_Dashboard/clientes.html |
| 72 | GET | `/api/v1/clientes/:id/historial` | clientes:ver | `clientes.fetch.js#historial` | Management_Dashboard/clientes.html |
| 73 | POST | `/api/v1/clientes/:id/interacciones` | clientes:editar | `clientes.fetch.js#registrarInteraccion` | Management_Dashboard/clientes.html |
| 74 | PUT | `/api/v1/clientes/:id/categorias` | clientes:editar | `clientes.fetch.js#setCategorias` | Management_Dashboard/clientes.html |

## Cliente-categorías

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 75 | POST | `/api/v1/cliente-categorias` | PUBLIC* | `clienteCategorias.fetch.js#crear` | Management_Dashboard/clientes.html |
| 76 | GET | `/api/v1/cliente-categorias` | PUBLIC* | `clienteCategorias.fetch.js#listar` | Management_Dashboard/clientes.html |
| 77 | GET | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | PUBLIC* | `clienteCategorias.fetch.js#obtener` | Management_Dashboard/clientes.html |
| 78 | DELETE | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | PUBLIC* | `clienteCategorias.fetch.js#eliminar` | Management_Dashboard/clientes.html |

## PQR

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 79 | POST | `/api/v1/pqr` | AUTH | `pqr.fetch.js#crear` | Personal_Dashboard/pqr.html |
| 80 | GET | `/api/v1/pqr` | pqr:ver | `pqr.fetch.js#listar` | Management_Dashboard/pqr.html |
| 81 | PATCH | `/api/v1/pqr/:id/respuesta` | pqr:editar | `pqr.fetch.js#responder` | Management_Dashboard/pqr.html |
| 82 | PATCH | `/api/v1/pqr/:id/cierre` | pqr:editar | `pqr.fetch.js#cerrar` | Management_Dashboard/pqr.html |

## Categorías de interés

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 83 | GET | `/api/v1/categorias-interes` | clientes:ver | `categoriasInteres.fetch.js#listar` | Management_Dashboard/clientes.html |
| 84 | POST | `/api/v1/categorias-interes` | clientes:crear | `categoriasInteres.fetch.js#crear` | Management_Dashboard/clientes.html |

## Notificaciones

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 85 | GET | `/api/v1/notificaciones/configuracion` | notificaciones:ver | `notificaciones.fetch.js#obtenerConfiguracion` | Management_Dashboard/notificaciones.html |
| 86 | PUT | `/api/v1/notificaciones/configuracion` | notificaciones:editar | `notificaciones.fetch.js#actualizarConfiguracion` | Management_Dashboard/notificaciones.html |
| 87 | GET | `/api/v1/notificaciones/plantillas` | notificaciones:ver | `notificaciones.fetch.js#listarPlantillas` | Management_Dashboard/notificaciones.html |
| 88 | PUT | `/api/v1/notificaciones/plantillas/:tipo` | notificaciones:editar | `notificaciones.fetch.js#actualizarPlantilla` | Management_Dashboard/notificaciones.html |

## Envíos de notificación

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 89 | GET | `/api/v1/envios-notificacion` | notificaciones:ver | `enviosNotificacion.fetch.js#listar` | Management_Dashboard/notificaciones.html |
| 90 | POST | `/api/v1/envios-notificacion/:id/reenvio` | notificaciones:editar | `enviosNotificacion.fetch.js#reenviar` | Management_Dashboard/notificaciones.html |

## Desempeño

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 91 | GET | `/api/v1/desempeno/retroalimentacion` | desempeno:ver | `desempeno.fetch.js#retroalimentacion` | Management_Dashboard/desempeno.html |
| 92 | POST | `/api/v1/desempeno/informes` | desempeno:crear | `desempeno.fetch.js#generarInforme` | Management_Dashboard/desempeno.html |
| 93 | GET | `/api/v1/desempeno/informes/:id` | desempeno:ver | `desempeno.fetch.js#obtenerInforme` | Management_Dashboard/desempeno.html |
| 94 | POST | `/api/v1/desempeno/informes/:id/envio` | desempeno:ver | `desempeno.fetch.js#enviarInforme` | Management_Dashboard/desempeno.html |

## Encuestas

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 95 | GET | `/api/v1/encuestas/pendientes` | desempeno:ver | `encuestas.fetch.js#listarPendientes` | Management_Dashboard/desempeno.html |
| 96 | POST | `/api/v1/encuestas` | AUTH | `encuestas.fetch.js#crear` | Personal_Dashboard/encuestas.html |
| 97 | PATCH | `/api/v1/encuestas/:id/categoria` | desempeno:editar | `encuestas.fetch.js#categorizar` | Management_Dashboard/desempeno.html |

## Indicadores

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 98 | GET | `/api/v1/indicadores` | desempeno:ver | `indicadores.fetch.js#obtener` | Management_Dashboard/index.html |

## Roles

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 99 | POST | `/api/v1/roles` | roles:crear | `roles.fetch.js#crear` | Management_Dashboard/roles-permisos.html |
| 100 | GET | `/api/v1/roles` | roles:ver | `roles.fetch.js#listar` | Management_Dashboard/roles-permisos.html |
| 101 | GET | `/api/v1/roles/:id` | roles:ver | `roles.fetch.js#obtener` | Management_Dashboard/roles-permisos.html |
| 102 | PUT | `/api/v1/roles/:id` | roles:editar | `roles.fetch.js#actualizar` | Management_Dashboard/roles-permisos.html |
| 103 | PATCH | `/api/v1/roles/:id/estado` | roles:cambiar_estado | `roles.fetch.js#cambiarEstado` | Management_Dashboard/roles-permisos.html |
| 104 | POST | `/api/v1/roles/:id/modulos` | roles:editar | `roles.fetch.js#asignarModulo` | Management_Dashboard/roles-permisos.html |
| 105 | GET | `/api/v1/roles/:id/modulos` | roles:ver | `roles.fetch.js#listarModulos` | Management_Dashboard/roles-permisos.html |
| 106 | DELETE | `/api/v1/roles/:id/modulos/:idModulo` | roles:editar | `roles.fetch.js#retirarModulo` | Management_Dashboard/roles-permisos.html |

## Usuarios

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 107 | POST | `/api/v1/usuarios` | usuarios:crear | `usuarios.fetch.js#crear` | Management_Dashboard/usuarios.html |
| 108 | GET | `/api/v1/usuarios` | usuarios:ver | `usuarios.fetch.js#listar` | Management_Dashboard/usuarios.html |
| 109 | GET | `/api/v1/usuarios/:id` | usuarios:ver | `usuarios.fetch.js#obtener` | Management_Dashboard/usuarios.html |
| 110 | PUT | `/api/v1/usuarios/:id` | usuarios:editar | `usuarios.fetch.js#actualizar` | Management_Dashboard/usuarios.html |
| 111 | PATCH | `/api/v1/usuarios/:id/estado` | usuarios:cambiar_estado | `usuarios.fetch.js#cambiarEstado` | Management_Dashboard/usuarios.html |

## CRUD genérico

| # | Method | Path | Access | Wrapper | Screen |
|---|---|---|---|---|---|
| 112 | POST | `/api/v1/servicios-paquete` | PUBLIC* | `serviciosPaquete.fetch.js#crear` | Management_Dashboard/paquetes.html |
| 113 | GET | `/api/v1/servicios-paquete` | PUBLIC* | `serviciosPaquete.fetch.js#listar` | Management_Dashboard/paquetes.html |
| 114 | GET | `/api/v1/servicios-paquete/:id` | PUBLIC* | `serviciosPaquete.fetch.js#obtener` | Management_Dashboard/paquetes.html |
| 115 | PUT | `/api/v1/servicios-paquete/:id` | PUBLIC* | `serviciosPaquete.fetch.js#actualizar` | Management_Dashboard/paquetes.html |
| 116 | DELETE | `/api/v1/servicios-paquete/:id` | PUBLIC* | `serviciosPaquete.fetch.js#eliminar` | Management_Dashboard/paquetes.html |
| 117 | POST | `/api/v1/otrosies` | PUBLIC* | `otrosies.fetch.js#crear` | Management_Dashboard/contratos.html |
| 118 | GET | `/api/v1/otrosies` | PUBLIC* | `otrosies.fetch.js#listar` | Management_Dashboard/contratos.html |
| 119 | GET | `/api/v1/otrosies/:id` | PUBLIC* | `otrosies.fetch.js#obtener` | Management_Dashboard/contratos.html |
| 120 | PUT | `/api/v1/otrosies/:id` | PUBLIC* | `otrosies.fetch.js#actualizar` | Management_Dashboard/contratos.html |
| 121 | DELETE | `/api/v1/otrosies/:id` | PUBLIC* | `otrosies.fetch.js#eliminar` | Management_Dashboard/contratos.html |
| 122 | POST | `/api/v1/alertas-contrato` | PUBLIC* | `alertasContrato.fetch.js#crear` | Management_Dashboard/contratos.html |
| 123 | GET | `/api/v1/alertas-contrato` | PUBLIC* | `alertasContrato.fetch.js#listar` | Management_Dashboard/contratos.html |
| 124 | GET | `/api/v1/alertas-contrato/:id` | PUBLIC* | `alertasContrato.fetch.js#obtener` | Management_Dashboard/contratos.html |
| 125 | PUT | `/api/v1/alertas-contrato/:id` | PUBLIC* | `alertasContrato.fetch.js#actualizar` | Management_Dashboard/contratos.html |
| 126 | DELETE | `/api/v1/alertas-contrato/:id` | PUBLIC* | `alertasContrato.fetch.js#eliminar` | Management_Dashboard/contratos.html |
| 127 | POST | `/api/v1/programaciones-transporte` | PUBLIC* | `programaciones.fetch.js#crear` | Management_Dashboard/transporte.html |
| 128 | GET | `/api/v1/programaciones-transporte` | PUBLIC* | `programaciones.fetch.js#listar` | Management_Dashboard/transporte.html |
| 129 | GET | `/api/v1/programaciones-transporte/:id` | PUBLIC* | `programaciones.fetch.js#obtener` | Management_Dashboard/transporte.html |
| 130 | PUT | `/api/v1/programaciones-transporte/:id` | PUBLIC* | `programaciones.fetch.js#actualizar` | Management_Dashboard/transporte.html |
| 131 | DELETE | `/api/v1/programaciones-transporte/:id` | PUBLIC* | `programaciones.fetch.js#eliminar` | Management_Dashboard/transporte.html |
| 132 | POST | `/api/v1/pasajeros` | PUBLIC* | `pasajeros.fetch.js#crear` | Management_Dashboard/reservas.html |
| 133 | GET | `/api/v1/pasajeros` | PUBLIC* | `pasajeros.fetch.js#listar` | Management_Dashboard/reservas.html |
| 134 | GET | `/api/v1/pasajeros/:id` | PUBLIC* | `pasajeros.fetch.js#obtener` | Management_Dashboard/reservas.html |
| 135 | PUT | `/api/v1/pasajeros/:id` | PUBLIC* | `pasajeros.fetch.js#actualizar` | Management_Dashboard/reservas.html |
| 136 | DELETE | `/api/v1/pasajeros/:id` | PUBLIC* | `pasajeros.fetch.js#eliminar` | Management_Dashboard/reservas.html |
| 137 | POST | `/api/v1/pagos` | PUBLIC* | `pagos.fetch.js#crear` | Management_Dashboard/ventas-pagos.html |
| 138 | GET | `/api/v1/pagos` | PUBLIC* | `pagos.fetch.js#listar` | Management_Dashboard/ventas-pagos.html |
| 139 | GET | `/api/v1/pagos/:id` | PUBLIC* | `pagos.fetch.js#obtener` | Management_Dashboard/ventas-pagos.html |
| 140 | PUT | `/api/v1/pagos/:id` | PUBLIC* | `pagos.fetch.js#actualizar` | Management_Dashboard/ventas-pagos.html |
| 141 | DELETE | `/api/v1/pagos/:id` | PUBLIC* | `pagos.fetch.js#eliminar` | Management_Dashboard/ventas-pagos.html |
| 142 | POST | `/api/v1/interacciones` | PUBLIC* | `interacciones.fetch.js#crear` | Management_Dashboard/clientes.html |
| 143 | GET | `/api/v1/interacciones` | PUBLIC* | `interacciones.fetch.js#listar` | Management_Dashboard/clientes.html |
| 144 | GET | `/api/v1/interacciones/:id` | PUBLIC* | `interacciones.fetch.js#obtener` | Management_Dashboard/clientes.html |
| 145 | PUT | `/api/v1/interacciones/:id` | PUBLIC* | `interacciones.fetch.js#actualizar` | Management_Dashboard/clientes.html |
| 146 | DELETE | `/api/v1/interacciones/:id` | PUBLIC* | `interacciones.fetch.js#eliminar` | Management_Dashboard/clientes.html |
| 147 | POST | `/api/v1/plantillas-notificacion` | PUBLIC* | `plantillas.fetch.js#crear` | Management_Dashboard/notificaciones.html |
| 148 | GET | `/api/v1/plantillas-notificacion` | PUBLIC* | `plantillas.fetch.js#listar` | Management_Dashboard/notificaciones.html |
| 149 | GET | `/api/v1/plantillas-notificacion/:id` | PUBLIC* | `plantillas.fetch.js#obtener` | Management_Dashboard/notificaciones.html |
| 150 | PUT | `/api/v1/plantillas-notificacion/:id` | PUBLIC* | `plantillas.fetch.js#actualizar` | Management_Dashboard/notificaciones.html |
| 151 | DELETE | `/api/v1/plantillas-notificacion/:id` | PUBLIC* | `plantillas.fetch.js#eliminar` | Management_Dashboard/notificaciones.html |
| 152 | POST | `/api/v1/configuracion-notificaciones` | PUBLIC* | `configuracionNotif.fetch.js#crear` | Management_Dashboard/notificaciones.html |
| 153 | GET | `/api/v1/configuracion-notificaciones` | PUBLIC* | `configuracionNotif.fetch.js#listar` | Management_Dashboard/notificaciones.html |
| 154 | GET | `/api/v1/configuracion-notificaciones/:id` | PUBLIC* | `configuracionNotif.fetch.js#obtener` | Management_Dashboard/notificaciones.html |
| 155 | PUT | `/api/v1/configuracion-notificaciones/:id` | PUBLIC* | `configuracionNotif.fetch.js#actualizar` | Management_Dashboard/notificaciones.html |
| 156 | DELETE | `/api/v1/configuracion-notificaciones/:id` | PUBLIC* | `configuracionNotif.fetch.js#eliminar` | Management_Dashboard/notificaciones.html |
| 157 | POST | `/api/v1/informes-envio` | PUBLIC* | `informesEnvio.fetch.js#crear` | Management_Dashboard/notificaciones.html |
| 158 | GET | `/api/v1/informes-envio` | PUBLIC* | `informesEnvio.fetch.js#listar` | Management_Dashboard/notificaciones.html |
| 159 | GET | `/api/v1/informes-envio/:id` | PUBLIC* | `informesEnvio.fetch.js#obtener` | Management_Dashboard/notificaciones.html |
| 160 | PUT | `/api/v1/informes-envio/:id` | PUBLIC* | `informesEnvio.fetch.js#actualizar` | Management_Dashboard/notificaciones.html |
| 161 | DELETE | `/api/v1/informes-envio/:id` | PUBLIC* | `informesEnvio.fetch.js#eliminar` | Management_Dashboard/notificaciones.html |
| 162 | POST | `/api/v1/informes-desempeno` | PUBLIC* | `informesDesempeno.fetch.js#crear` | Management_Dashboard/desempeno.html |
| 163 | GET | `/api/v1/informes-desempeno` | PUBLIC* | `informesDesempeno.fetch.js#listar` | Management_Dashboard/desempeno.html |
| 164 | GET | `/api/v1/informes-desempeno/:id` | PUBLIC* | `informesDesempeno.fetch.js#obtener` | Management_Dashboard/desempeno.html |
| 165 | PUT | `/api/v1/informes-desempeno/:id` | PUBLIC* | `informesDesempeno.fetch.js#actualizar` | Management_Dashboard/desempeno.html |
| 166 | DELETE | `/api/v1/informes-desempeno/:id` | PUBLIC* | `informesDesempeno.fetch.js#eliminar` | Management_Dashboard/desempeno.html |
| 167 | POST | `/api/v1/modulos` | PUBLIC* | `modulos.fetch.js#crear` | Management_Dashboard/roles-permisos.html |
| 168 | GET | `/api/v1/modulos` | PUBLIC* | `modulos.fetch.js#listar` | Management_Dashboard/roles-permisos.html |
| 169 | GET | `/api/v1/modulos/:id` | PUBLIC* | `modulos.fetch.js#obtener` | Management_Dashboard/roles-permisos.html |
| 170 | PUT | `/api/v1/modulos/:id` | PUBLIC* | `modulos.fetch.js#actualizar` | Management_Dashboard/roles-permisos.html |
| 171 | DELETE | `/api/v1/modulos/:id` | PUBLIC* | `modulos.fetch.js#eliminar` | Management_Dashboard/roles-permisos.html |
| 172 | POST | `/api/v1/permisos` | PUBLIC* | `permisos.fetch.js#crear` | Management_Dashboard/roles-permisos.html |
| 173 | GET | `/api/v1/permisos` | PUBLIC* | `permisos.fetch.js#listar` | Management_Dashboard/roles-permisos.html |
| 174 | GET | `/api/v1/permisos/:id` | PUBLIC* | `permisos.fetch.js#obtener` | Management_Dashboard/roles-permisos.html |
| 175 | PUT | `/api/v1/permisos/:id` | PUBLIC* | `permisos.fetch.js#actualizar` | Management_Dashboard/roles-permisos.html |
| 176 | DELETE | `/api/v1/permisos/:id` | PUBLIC* | `permisos.fetch.js#eliminar` | Management_Dashboard/roles-permisos.html |
| 177 | POST | `/api/v1/bitacora` | PUBLIC* | `bitacora.fetch.js#crear` | Management_Dashboard/auditoria.html |
| 178 | GET | `/api/v1/bitacora` | PUBLIC* | `bitacora.fetch.js#listar` | Management_Dashboard/auditoria.html |
| 179 | GET | `/api/v1/bitacora/:id` | PUBLIC* | `bitacora.fetch.js#obtener` | Management_Dashboard/auditoria.html |
| 180 | PUT | `/api/v1/bitacora/:id` | PUBLIC* | `bitacora.fetch.js#actualizar` | Management_Dashboard/auditoria.html |
| 181 | DELETE | `/api/v1/bitacora/:id` | PUBLIC* | `bitacora.fetch.js#eliminar` | Management_Dashboard/auditoria.html |
| 182 | POST | `/api/v1/tokens-recuperacion` | PUBLIC* | `tokensRecuperacion.fetch.js#crear` | Management_Dashboard/auditoria.html |
| 183 | GET | `/api/v1/tokens-recuperacion` | PUBLIC* | `tokensRecuperacion.fetch.js#listar` | Management_Dashboard/auditoria.html |
| 184 | GET | `/api/v1/tokens-recuperacion/:id` | PUBLIC* | `tokensRecuperacion.fetch.js#obtener` | Management_Dashboard/auditoria.html |
| 185 | PUT | `/api/v1/tokens-recuperacion/:id` | PUBLIC* | `tokensRecuperacion.fetch.js#actualizar` | Management_Dashboard/auditoria.html |
| 186 | DELETE | `/api/v1/tokens-recuperacion/:id` | PUBLIC* | `tokensRecuperacion.fetch.js#eliminar` | Management_Dashboard/auditoria.html |
| 187 | POST | `/api/v1/tokens-revocados` | PUBLIC* | `tokensRevocados.fetch.js#crear` | Management_Dashboard/auditoria.html |
| 188 | GET | `/api/v1/tokens-revocados` | PUBLIC* | `tokensRevocados.fetch.js#listar` | Management_Dashboard/auditoria.html |
| 189 | GET | `/api/v1/tokens-revocados/:id` | PUBLIC* | `tokensRevocados.fetch.js#obtener` | Management_Dashboard/auditoria.html |
| 190 | PUT | `/api/v1/tokens-revocados/:id` | PUBLIC* | `tokensRevocados.fetch.js#actualizar` | Management_Dashboard/auditoria.html |
| 191 | DELETE | `/api/v1/tokens-revocados/:id` | PUBLIC* | `tokensRevocados.fetch.js#eliminar` | Management_Dashboard/auditoria.html |
