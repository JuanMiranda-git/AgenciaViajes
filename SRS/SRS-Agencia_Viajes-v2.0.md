# SRS — Sistema de Gestión de Operaciones Turísticas

## 1. Introducción

### 1.1 Propósito

Esta Especificación de Requerimientos de Software define el comportamiento funcional y las restricciones no funcionales del **Sistema de Gestión de Operaciones Turísticas** para la agencia de viajes Tours [nombre por definir], ubicada en la Calle 74 #43A-5 Sur, Local 230A, Sabaneta (Antioquia), constituida en 2017 y especializada en paquetes turísticos nacionales (Antioquia, Caribe, Pacífico, Eje Cafetero) e internacionales (América y Europa). Cubre el sistema completo: roles y permisos, usuarios y acceso, paquetes turísticos, itinerarios, proveedores, contratos, transporte, reservas, confirmaciones automáticas, ventas y pagos, CRM y medición del desempeño.

Esta es la **versión 2.0**. Sustituye a la v1.0 (2026-08-06), que solo recogía una parte de la matriz de historias de usuario. La v2.0 cubre el total del sistema: 13 características, 73 historias de usuario y 176 requerimientos funcionales, y sirve de insumo directo para el Desarrollo Guiado por Especificaciones (Spec-Driven Development) con GitHub spec-kit.

### 1.2 Convenciones del documento

- `RF-<CAR>-##` — requerimiento funcional; `<CAR>` es el código de la característica (tabla de la sección 4). La numeración es correlativa dentro de cada característica y no se reutiliza.
- `RNF-<CAT>-##` — requerimiento no funcional, con categorías fijas: `REN` rendimiento, `SEG` seguridad informática, `PRI` privacidad y datos personales, `SAF` seguridad física/safety, `USA` usabilidad, `CAL` otros atributos de calidad, `TEC` restricción tecnológica.
- `RN-##` — regla de negocio; `HU-##` — historia de usuario (`historias-usuario-Agencia_Viajes.md`); `TBD-##` — asunto pendiente (Apéndice C).
- `FR-###` — numeración de requerimientos dentro de cada spec de spec-kit; cada FR indica entre paréntesis el `RF-` del que proviene.
- Prioridad: **Alta** (sin esto el sistema no cumple su propósito), **Media** (el sistema es utilizable con trabajo manual adicional), **Baja** (mejora postergable). La prioridad del RF es la de su historia.
- «Debe» expresa una obligación vinculante. *Fuente* indica la historia v2.0 y el código de la matriz Excel del que proviene, o «inferida» si se dedujo de la ficha.
- La característica (sección 4) equivale a un **módulo**, a una **épica** del archivo de historias y a una **spec** (`specs/NNN-modulo/spec.md`).

### 1.3 Audiencia objetivo y sugerencias de lectura

- **Aprendices / equipo de desarrollo:** secciones 2.5, 3, 4 y 5 completas; luego la spec del módulo asignado y `constitution.md`.
- **QA / pruebas:** sección 4 (columna Verificación), sección 5 y los criterios Given-When-Then del archivo de historias.
- **Cliente (Agencia de Viajes Tours (Sabaneta)):** secciones 1 y 2 para validar alcance y objetivos.
- **Instructores / Product Owner:** sección 4 (trazabilidad), Apéndice C (TBD) y Apéndice D (trazabilidad HU → RF → spec).

### 1.4 Alcance del producto

El sistema es una **aplicación web responsive** que reemplaza la gestión manual de reservas (WhatsApp, hojas de cálculo, papel) por una plataforma única donde el personal de la agencia diseña paquetes e itinerarios, controla proveedores, contratos y transporte, registra ventas y hace seguimiento a los clientes, y donde los clientes consultan el catálogo, reservan y reciben sus confirmaciones.

Objetivos de negocio (ficha, problemas 1 a 4): eliminar errores y duplicaciones de reservas, atender consultas y PQR de forma continua, controlar proveedores y contratos para evitar problemas logísticos y contar con datos para decidir precios, promociones y mejoras del servicio.

**Fuera de alcance de esta versión:**

- Integración con sistemas de reservas de aerolíneas y hoteles (GDS) y con plataformas externas: la ficha excluye la integración con sistemas externos en el alcance inicial. La disponibilidad de proveedores se registra manualmente.
- Procesamiento directo de pagos con tarjeta: el sistema registra el pago y su resultado; la pasarela es una dependencia opcional (TBD-03).
- Capacitación del personal (excluida expresamente en la ficha), aplicación móvil nativa y traducción a otros idiomas.
- Contabilidad, facturación electrónica ante la DIAN y nómina.

### 1.5 Referencias

- Ficha del proyecto — `1 Ficha Proyecto/Proyecto Agencia Viajes.docx`.
- Matriz de historias de usuario — `2 Matriz Historias de Usuario/Matriz Historias de Usuario Proyecto Agencia de Turismo.xlsx` (57 filas de historia, con duplicados por rol).
- SRS v1.0 e historias v1.0 — `Requisitos (SRS)/v1.0/`.
- IEEE Std 830-1998, *Recommended Practice for Software Requirements Specifications*.
- Ley 1581 de 2012 y Decreto 1377 de 2013 (protección de datos personales); Ley 300 de 1996 y Ley 2068 de 2020 (turismo; Registro Nacional de Turismo de los prestadores).
- GitHub spec-kit — https://github.com/github/spec-kit.

## 2. Descripción general

### 2.1 Perspectiva del producto

Producto nuevo y autocontenido. Es un monolito web: un servidor Node.js/Express expone la API REST y sirve el frontend, con una base de datos MySQL. Se relaciona con dos servicios externos: el correo transaccional (confirmaciones, recordatorios, recuperación de contraseña) y, opcionalmente, una pasarela de pagos (TBD-03). Los proveedores (hoteles, aerolíneas, transportadores, guías) no usan el sistema: su información la registra la agencia.

### 2.2 Funciones del producto

- **Roles y permisos** — creación, edición, consulta y cambio de estado de roles y asignación de módulos (permisos) a cada rol.
- **Gestión de usuarios** — creación, consulta, búsqueda, edición, detalle, cambio de estado y reporte de usuarios.
- **Gestión de acceso** — inicio y cierre de sesión, registro de clientes, recuperación y restablecimiento de contraseña.
- **Paquetes turísticos** — diseño de paquetes con servicios incluidos, precios, fechas y cupos; catálogo público.
- **Itinerarios** — itinerarios de cada paquete con actividades programadas por día y hora.
- **Proveedores** — registro, consulta, actualización y estado de proveedores (hoteles, aerolíneas, transportadores, guías) y sus servicios.
- **Contratos con proveedores** — registro, consulta y actualización de contratos y otrosíes con proveedores, con alertas de vencimiento.
- **Transporte** — registro y consulta de transportes por proveedor, validación de contratos y programación de salidas para los paquetes.
- **Reservas** — reserva de paquetes y transporte por los clientes, panel de supervisión, modificaciones, cancelaciones e informes de viaje.
- **Confirmaciones y notificaciones automáticas** — configuración, plantillas, envío automático de confirmaciones, recordatorios y cambios, y registro de envíos.
- **Ventas y pagos** — ventas asociadas a reservas confirmadas, pagos y abonos con varios métodos, comprobantes, historial y anulaciones.
- **Relación con clientes (CRM)** — ficha del cliente con preferencias, interacciones, clasificación por intereses, historial y PQR.
- **Medición del desempeño** — encuestas de satisfacción, análisis de retroalimentación, reportes de reservas e ingresos, informes personalizados y tablero.

### 2.3 Clases de usuario y características

| Clase | Descripción | Frecuencia de uso | Privilegios | Importancia |
|---|---|---|---|---|
| Administrador | Personal de la agencia (gerente, asesores) que configura el sistema y opera el negocio; la agencia puede crear roles adicionales (p. ej. Asesor) con permisos parciales | Diaria | Acceso según permisos; el rol Administrador tiene acceso total | Alta |
| Cliente | Persona que compra paquetes turísticos y viaja | Ocasional (antes, durante y después del viaje) | Catálogo, sus reservas, pagos, informes de viaje, PQR, encuestas y su perfil | Alta |
| Visitante | Persona sin cuenta que consulta el catálogo publicado | Ocasional | Ver paquetes publicados y registrarse | Media |

### 2.4 Ambiente de operación

Navegadores Chrome, Edge, Firefox y Safari en sus dos últimas versiones mayores, en computador (personal de la agencia) y celular (clientes). Servidor con Node.js 20 LTS y MySQL 8, disponible 24 horas para que los clientes consulten y reserven fuera del horario de oficina.

### 2.5 Restricciones de diseño e implementación

El stack es una restricción del programa de formación (no una preferencia de diseño) y se detalla en `constitution.md`:

| ID | Requerimiento | Prioridad | Verificación |
|---|---|---|---|
| RNF-TEC-01 | El backend debe ser un monolito en Node.js 20 LTS con Express, organizado por capas (rutas, controladores, servicios, repositorios). | Alta | Inspección |
| RNF-TEC-02 | La base de datos debe ser MySQL 8, accedida con `mysql2/promise` mediante pool y consultas parametrizadas, sin ORM. | Alta | Inspección |
| RNF-TEC-03 | El frontend debe construirse con HTML5, CSS3 y JavaScript vanilla (ES2020, módulos ES), sin frameworks ni librerías. | Alta | Inspección |
| RNF-TEC-04 | La comunicación debe hacerse mediante una API REST JSON versionada en `/api/v1` con autenticación JWT. | Alta | Inspección |

### 2.6 Documentación de usuario

Manual de usuario para el personal de la agencia (administración, paquetes, proveedores, reservas, ventas, CRM) y guía rápida para clientes (registro, reserva, pagos, informes de viaje), además del manual técnico (instalación, variables de entorno, scripts SQL y colección de pruebas), en PDF.

### 2.7 Supuestos y dependencias

- **Supuesto:** La disponibilidad de cupos de hoteles, vuelos y transporte la confirma el personal con el proveedor y la registra en el sistema; no hay integración en línea con proveedores.
- **Supuesto:** La reserva hecha por el cliente queda pendiente hasta que la agencia la confirma; el pago se registra como venta sobre una reserva confirmada (HU-59), tal como lo exige la matriz.
- **Supuesto:** Los precios se manejan en pesos colombianos; los paquetes internacionales también se cotizan en COP (sin conversión de moneda en esta versión).
- **Supuesto:** El porcentaje mínimo de abono, las políticas de cancelación y los días de recordatorio son parámetros configurables (TBD-04).
- **Dependencia:** Servicio de correo SMTP para confirmaciones, recordatorios, notificaciones y recuperación de contraseña (TBD-02).
- **Dependencia:** Pasarela de pagos para tarjeta (TBD-03); sin ella, los pagos con tarjeta se registran con el número de aprobación del datáfono.

## 3. Requerimientos de interfaz externa

### 3.1 Interfaces de usuario

Interfaz web en español con menú lateral según permisos: Tablero, Paquetes, Itinerarios, Transporte, Proveedores, Contratos, Reservas, Ventas, Clientes (CRM), Desempeño y Configuración (roles, usuarios, notificaciones). Encabezado con migas de pan; tablas con búsqueda, filtros, paginación de 10 registros y acciones ver/editar/cambiar estado; formularios con validación en línea; confirmación con `<dialog>` antes de guardar cambios de estado, eliminar asociaciones, cancelar o anular. El portal del cliente muestra el catálogo de paquetes, el formulario de reserva paso a paso, Mis reservas, Mis pagos, PQR y Mi perfil.

Formatos colombianos: fecha dd/mm/aaaa, hora de 12 h, moneda `$ 2.999.000`. Mensajes de error junto al campo con causa y acción.

### 3.2 Interfaces de hardware

No aplica: el sistema no interactúa con hardware especializado; basta un computador o celular con navegador e impresora opcional para vouchers e informes.

### 3.3 Interfaces de software

- **MySQL 8** — almacenamiento de todas las entidades (sección 6.1).
- **Servicio de correo (SMTP)** — confirmaciones de reserva con voucher en PDF, recordatorios, cambios y cancelaciones, recuperación de contraseña e informes (TBD-02).
- **Pasarela de pagos** — opcional (TBD-03); el sistema guarda el resultado (aprobado/rechazado y motivo).
- **Generación de PDF** en el servidor para vouchers, comprobantes e informes de viaje.

### 3.4 Interfaces de comunicaciones

HTTPS (TLS 1.2 o superior) entre navegador y servidor, mensajes JSON sobre la API REST `/api/v1` con token JWT en `Authorization: Bearer`. Correos con plantilla HTML responsive por SMTP con TLS. El botón «Contactar cliente» abre WhatsApp Web o el cliente de correo con datos precargados (enlace, sin integración).

## 4. Características del sistema

Códigos de característica: `ROL` Roles y permisos, `USR` Gestión de usuarios, `ACC` Gestión de acceso, `PAQ` Paquetes turísticos, `ITI` Itinerarios, `PRO` Proveedores, `CON` Contratos con proveedores, `TRA` Transporte, `RES` Reservas, `NOT` Confirmaciones y notificaciones automáticas, `VEN` Ventas y pagos, `CRM` Relación con clientes (CRM), `DES` Medición del desempeño.

| § | Característica | Código | Prioridad | HU | RF | Spec |
|---|---|---|---|---|---|---|
| 4.1 | Roles y permisos | ROL | Alta | 8 | 18 | `001-roles-permisos` |
| 4.2 | Gestión de usuarios | USR | Alta | 7 | 15 | `002-gestion-usuarios` |
| 4.3 | Gestión de acceso | ACC | Alta | 5 | 14 | `003-gestion-acceso` |
| 4.4 | Paquetes turísticos | PAQ | Alta | 8 | 23 | `004-paquetes-turisticos` |
| 4.5 | Itinerarios | ITI | Alta | 7 | 13 | `005-itinerarios` |
| 4.6 | Proveedores | PRO | Alta | 5 | 12 | `006-proveedores` |
| 4.7 | Contratos con proveedores | CON | Alta | 4 | 9 | `007-contratos` |
| 4.8 | Transporte | TRA | Alta | 5 | 11 | `008-transporte` |
| 4.9 | Reservas | RES | Alta | 5 | 17 | `009-reservas` |
| 4.10 | Confirmaciones y notificaciones automáticas | NOT | Alta | 4 | 8 | `010-notificaciones` |
| 4.11 | Ventas y pagos | VEN | Alta | 4 | 10 | `011-ventas-pagos` |
| 4.12 | Relación con clientes (CRM) | CRM | Media | 6 | 12 | `012-crm-clientes` |
| 4.13 | Medición del desempeño | DES | Media | 5 | 14 | `013-desempeno` |

### 4.1 Roles y permisos

**4.1.1 Descripción y prioridad**

Define los roles del sistema y los módulos a los que cada rol tiene acceso. Es la base del control de acceso de todas las demás características. **Prioridad: Alta.**

Actores: Administrador. Historias: HU-01, HU-02, HU-03, HU-04, HU-05, HU-06, HU-07, HU-08. Spec: `specs/001-roles-permisos/spec.md`.

**4.1.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-01 | Administrador solicita crear un rol con nombre, descripción y estado | El sistema crea el rol y lo muestra en el listado. |
| HU-02 | Administrador solicita editar el nombre, la descripción y el estado de un rol | El sistema guarda los cambios y muestra «Rol actualizado». |
| HU-03 | Administrador solicita ver la lista de roles registrados | Veo una tabla paginada con nombre, descripción, número de usuarios asignados, estado y acciones. |
| HU-04 | Administrador solicita activar o inactivar un rol | Su estado cambia a inactivo y deja de ofrecerse al crear usuarios. |
| HU-05 | Administrador solicita ver toda la información de un rol | Veo nombre, descripción, fecha de creación, módulos con sus permisos y usuarios asignados. |
| HU-06 | Administrador solicita asignar módulos a un rol con sus permisos (ver, crear, editar, cambiar estado) | El sistema crea el permiso activo y lo muestra en la lista de módulos del rol. |
| HU-07 | Administrador solicita ver la lista de módulos asociados a un rol | Veo cada módulo con sus permisos y estado. |
| HU-08 | Administrador solicita retirar un módulo asociado a un rol | El sistema elimina la asociación y actualiza la lista. |

**4.1.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-ROL-01 | El sistema debe permitir al Administrador crear roles con nombre (obligatorio, máximo 80 caracteres), descripción (máximo 250) y estado. | Alta | HU-01 · HU_01 | Prueba funcional (API) |
| RF-ROL-02 | El sistema debe rechazar nombres de rol duplicados sin distinguir mayúsculas ni espacios extremos. | Alta | HU-01 · HU_01 | Prueba funcional (API) |
| RF-ROL-03 | El sistema debe solicitar confirmación antes de crear el rol. | Alta | HU-01 · HU_01 | Prueba funcional (API) |
| RF-ROL-04 | El sistema debe permitir editar nombre, descripción y estado de un rol, solicitando confirmación. | Alta | HU-02 · HU_02 | Prueba funcional (API) |
| RF-ROL-05 | El sistema debe impedir cambiar el nombre de un rol por uno ya registrado o renombrar un rol base. | Alta | HU-02 · HU_02 | Prueba funcional (API) |
| RF-ROL-06 | El sistema debe listar los roles con nombre, descripción, número de usuarios asignados y estado, con paginación y filtro por nombre y estado. | Media | HU-03 · HU_03 | Prueba funcional (API) |
| RF-ROL-07 | El sistema debe restringir el listado de roles a usuarios con permiso sobre el módulo Roles. | Media | HU-03 · HU_03 | Prueba de interfaz + API |
| RF-ROL-08 | El sistema debe permitir cambiar el estado de un rol entre activo e inactivo solo después de la confirmación del usuario. | Alta | HU-04 · HU_04 | Prueba funcional (API) |
| RF-ROL-09 | El sistema debe rechazar la inactivación de un rol con usuarios activos o de un rol base. | Alta | HU-04 · HU_04 | Prueba funcional (API) |
| RF-ROL-10 | El sistema debe mostrar el detalle de un rol con fecha de creación, módulos y permisos asociados y usuarios asignados. | Media | HU-05 · HU_05 | Prueba de interfaz + API |
| RF-ROL-11 | El sistema debe mostrar un mensaje de error claro cuando el detalle no se pueda cargar. | Media | HU-05 · HU_05 | Prueba de interfaz + API |
| RF-ROL-12 | El sistema debe permitir asignar a un rol uno o más módulos con permisos de ver, crear, editar y cambiar estado. | Alta | HU-06 · HU_06, HU_11 | Prueba funcional (API) |
| RF-ROL-13 | El sistema debe impedir asignaciones duplicadas de un mismo módulo a un rol. | Alta | HU-06 · HU_06, HU_11 | Prueba funcional (API) |
| RF-ROL-14 | El sistema debe aplicar los permisos asignados en el menú y en la autorización de la API. | Alta | HU-06 · HU_06, HU_11 | Prueba funcional (API) |
| RF-ROL-15 | El sistema debe listar los módulos asociados a un rol con sus permisos y estado. | Media | HU-07 · HU_07 | Prueba funcional (API) |
| RF-ROL-16 | El sistema debe permitir regresar desde la vista de módulos al detalle del rol o al listado de roles. | Media | HU-07 · HU_07 | Prueba de interfaz + API |
| RF-ROL-17 | El sistema debe permitir retirar un módulo de un rol desde el detalle del rol, previa confirmación. | Media | HU-08 · HU_08 | Prueba funcional (API) |
| RF-ROL-18 | El sistema debe impedir retirar el último módulo de un rol activo y los módulos Roles y Usuarios del rol Administrador. | Media | HU-08 · HU_08 | Prueba funcional (API) |

### 4.2 Gestión de usuarios

**4.2.1 Descripción y prioridad**

Administra las cuentas del personal de la agencia y de los clientes. El correo es el identificador de acceso y no se puede modificar. **Prioridad: Alta.**

Actores: Administrador. Historias: HU-09, HU-10, HU-11, HU-12, HU-13, HU-14, HU-15. Depende de: 001-roles-permisos. Spec: `specs/002-gestion-usuarios/spec.md`.

**4.2.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-09 | Administrador solicita crear usuarios con nombre, correo, contraseña y rol | El sistema crea el usuario activo y muestra «Usuario creado». |
| HU-10 | Administrador solicita ver la lista de usuarios con su información principal | Veo nombre, correo, rol, estado y fecha de creación, paginados de 10 en 10. |
| HU-11 | Administrador solicita buscar un usuario por id, nombre o correo | El sistema muestra nombre, correo y estado del usuario 25. |
| HU-12 | Administrador solicita editar el nombre y el rol de un usuario | El sistema guarda los cambios y los aplica en su siguiente inicio de sesión. |
| HU-13 | Administrador solicita ver los datos específicos de un usuario | Veo nombre, correo, rol, estado, observación, fecha de creación y último acceso, sin la contraseña. |
| HU-14 | Administrador solicita activar o inactivar un usuario registrando una observación | El sistema cambia su estado, guarda la observación y muestra «Estado actualizado correctamente». |
| HU-15 | Administrador solicita generar un reporte de usuarios por rol y estado con su último acceso | Veo nombre, correo, rol, estado, fecha de creación y último acceso, con totales por estado. |

**4.2.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-USR-01 | El sistema debe permitir al Administrador crear usuarios con nombre completo, correo, contraseña y rol como campos obligatorios. | Alta | HU-09 · HU_09 | Prueba funcional (API) |
| RF-USR-02 | El sistema debe validar la unicidad del correo y la política de contraseña antes de crear el usuario. | Alta | HU-09 · HU_09 | Prueba funcional (API) |
| RF-USR-03 | El sistema debe restringir la creación de usuarios a quienes tengan permiso sobre el módulo Usuarios. | Alta | HU-09 · HU_09 | Prueba funcional (API) |
| RF-USR-04 | El sistema debe listar los usuarios con nombre, correo, rol, estado y fecha de creación, paginados. | Alta | HU-10 · HU_10 | Prueba funcional (API) |
| RF-USR-05 | El sistema debe permitir filtrar el listado por nombre, correo y estado. | Alta | HU-10 · HU_10 | Prueba de interfaz + API |
| RF-USR-06 | El sistema debe buscar usuarios por id exacto o por coincidencia parcial de nombre o correo y mostrar nombre, correo y estado. | Media | HU-11 · HU_12 | Prueba de interfaz + API |
| RF-USR-07 | El sistema debe informar «No se encontraron resultados» cuando la búsqueda no tenga coincidencias. | Media | HU-11 · HU_12 | Prueba funcional (API) |
| RF-USR-08 | El sistema debe permitir editar el nombre y el rol de un usuario. | Media | HU-12 · HU_13 | Prueba funcional (API) |
| RF-USR-09 | El sistema debe impedir la modificación del correo de un usuario. | Media | HU-12 · HU_13 | Prueba funcional (API) |
| RF-USR-10 | El sistema debe mostrar el detalle de un usuario sin exponer su contraseña, solo a usuarios con permiso sobre Usuarios. | Media | HU-13 · HU_14 | Prueba de interfaz + API |
| RF-USR-11 | El sistema debe mostrar un mensaje de error con la causa cuando no pueda cargar el detalle. | Media | HU-13 · HU_14 | Prueba de interfaz + API |
| RF-USR-12 | El sistema debe permitir cambiar el estado de un usuario entre activo e inactivo con una observación obligatoria de hasta 100 caracteres. | Alta | HU-14 · HU_15 | Prueba funcional (API) |
| RF-USR-13 | El sistema debe impedir inactivar al único Administrador activo. | Alta | HU-14 · HU_15 | Prueba funcional (API) |
| RF-USR-14 | El sistema debe mostrar un mensaje de éxito al cambiar el estado. | Alta | HU-14 · HU_15 | Prueba de interfaz + API |
| RF-USR-15 | El sistema debe generar un reporte de usuarios por rol y estado con fecha de creación, último acceso y totales por estado, exportable a CSV y PDF. | Baja | HU-15 · Inferida (ficha) | Prueba funcional (API) |

### 4.3 Gestión de acceso

**4.3.1 Descripción y prioridad**

Controla el ingreso de administradores y clientes con correo y contraseña, el registro de nuevos clientes y la recuperación de la contraseña por correo. **Prioridad: Alta.**

Actores: Administrador, Cliente, Visitante. Historias: HU-16, HU-17, HU-18, HU-19, HU-20. Depende de: 002-gestion-usuarios. Spec: `specs/003-gestion-acceso/spec.md`.

**4.3.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-16 | Administrador o Cliente solicita ingresar con mi correo y mi contraseña | El sistema me autentica y me lleva al tablero (Administrador) o a Mis reservas (Cliente). |
| HU-17 | Administrador o Cliente solicita cerrar mi sesión | El sistema invalida mi token, elimina la sesión del navegador y me envía a Iniciar sesión. |
| HU-18 | Administrador o Cliente solicita solicitar un enlace para restablecer mi contraseña con mi correo | El sistema genera un enlace con código de un solo uso válido por 30 minutos y lo envía a mi correo. |
| HU-19 | Administrador o Cliente solicita definir una nueva contraseña desde el enlace recibido | El sistema la actualiza, invalida el enlace y muestra «Contraseña cambiada correctamente». |
| HU-20 | Visitante solicita crear mi cuenta de cliente con mis datos y una contraseña | El sistema crea mi usuario con rol Cliente y mi ficha de cliente, y me deja con la sesión iniciada. |

**4.3.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-ACC-01 | El sistema debe autenticar a los usuarios con correo y contraseña y entregar un token JWT con su rol y permisos. | Alta | HU-16 · HU_16, HU_20 | Prueba funcional (API) |
| RF-ACC-02 | El sistema debe rechazar con un mensaje genérico el ingreso de usuarios no registrados o con contraseña incorrecta. | Alta | HU-16 · HU_16, HU_20 | Prueba funcional (API) |
| RF-ACC-03 | El sistema debe bloquear temporalmente un correo tras 5 intentos fallidos en 15 minutos y rechazar cuentas inactivas o bloqueadas. | Alta | HU-16 · HU_16, HU_20 | Prueba funcional (API) |
| RF-ACC-04 | El sistema debe dirigir a cada usuario a la página inicial de su rol. | Alta | HU-16 · HU_16, HU_20 | Prueba funcional (API) |
| RF-ACC-05 | El sistema debe invalidar el token del usuario al cerrar sesión y redirigirlo a la pantalla de inicio de sesión. | Alta | HU-17 · HU_17, HU_21 | Prueba de interfaz + API |
| RF-ACC-06 | El sistema debe generar y enviar al correo registrado un enlace de recuperación con código de un solo uso y vigencia de 30 minutos. | Alta | HU-18 · HU_18, HU_22 | Prueba funcional (entorno de pruebas de correo) |
| RF-ACC-07 | El sistema debe responder con el mismo mensaje exista o no el correo. | Alta | HU-18 · HU_18, HU_22 | Prueba funcional (API) |
| RF-ACC-08 | El sistema debe invalidar los enlaces anteriores al generar uno nuevo. | Alta | HU-18 · HU_18, HU_22 | Prueba funcional (API) |
| RF-ACC-09 | El sistema debe permitir definir una nueva contraseña con un enlace vigente, exigiendo que la confirmación coincida. | Alta | HU-19 · HU_19, HU_23 | Prueba funcional (API) |
| RF-ACC-10 | El sistema debe aplicar la política de complejidad de contraseña (8–50 caracteres, mayúscula, minúscula, número y carácter especial). | Alta | HU-19 · HU_19, HU_23 | Prueba funcional (API) |
| RF-ACC-11 | El sistema debe rechazar enlaces vencidos o usados. | Alta | HU-19 · HU_19, HU_23 | Prueba funcional (API) |
| RF-ACC-12 | El sistema debe permitir a un visitante registrarse como Cliente con nombre, documento, correo, celular y contraseña. | Alta | HU-20 · Inferida (ficha) | Prueba funcional (API) |
| RF-ACC-13 | El sistema debe crear la ficha de cliente del CRM al registrarse. | Alta | HU-20 · Inferida (ficha) | Prueba funcional (API) |
| RF-ACC-14 | El sistema debe exigir la autorización de tratamiento de datos para crear la cuenta. | Alta | HU-20 · Inferida (ficha) | Prueba funcional (API) |

### 4.4 Paquetes turísticos

**4.4.1 Descripción y prioridad**

Permite diseñar y personalizar paquetes turísticos con sus servicios (transporte, alojamiento, actividades, traslados), precio por persona, fechas y capacidad, y publicarlos en el catálogo que ven los clientes. **Prioridad: Alta.**

Actores: Administrador, Cliente, Visitante. Historias: HU-21, HU-22, HU-23, HU-24, HU-25, HU-26, HU-27, HU-28. Depende de: 001-roles-permisos. Spec: `specs/004-paquetes-turisticos/spec.md`.

**4.4.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-21 | Administrador solicita crear un paquete con nombre, descripción, destino, servicios incluidos, precio, fechas y capacidad | El sistema crea el paquete en borrador, muestra «Paquete creado» y me lleva a su vista de edición. |
| HU-22 | Administrador solicita ver la lista de paquetes con su información principal | Veo nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados de 10 en 10. |
| HU-23 | Administrador solicita buscar paquetes por palabras clave de nombre, destino o descripción | Veo los paquetes cuyo nombre, destino o descripción contienen la palabra, con nombre, precio, destino, estado y botón Ver detalles. |
| HU-24 | Administrador solicita editar los datos de un paquete existente | El formulario se carga con la información actual. |
| HU-25 | Administrador solicita ver todos los datos de un paquete | Veo nombre, descripción, precio desglosado (base y servicios), servicios incluidos con su proveedor, fechas, capacidad, cupos disponibles, itinerario y estado. |
| HU-26 | Administrador solicita cambiar el estado de un paquete entre borrador, publicado e inactivo | Aparece en el catálogo de clientes inmediatamente. |
| HU-27 | Administrador solicita asociar al paquete los servicios concretos de los proveedores (hotel, vuelo, actividad, traslado, seguro, alimentación) con su precio | Queda asociado y el precio desglosado del paquete se actualiza. |
| HU-28 | Cliente o Visitante solicita explorar los paquetes publicados filtrando por destino, tipo y precio | Veo tarjetas con nombre, destino, fechas, precio por persona y cupos disponibles. |

**4.4.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-PAQ-01 | El sistema debe permitir crear paquetes con nombre (≤100, sin HTML), descripción (≤500), destino principal, tipo de destino, servicios incluidos, precio base por persona, rango de fechas y capacidad máxima. | Alta | HU-21 · HU_24 | Prueba funcional (API) |
| RF-PAQ-02 | El sistema debe validar que el precio sea positivo con dos decimales, que la fecha fin sea igual o posterior a la de inicio y que la capacidad esté entre 1 y 9999. | Alta | HU-21 · HU_24 | Prueba funcional (API) |
| RF-PAQ-03 | El sistema debe crear el paquete en estado borrador y rechazar nombres duplicados. | Alta | HU-21 · HU_24 | Prueba funcional (API) |
| RF-PAQ-04 | El sistema debe listar los paquetes con nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados de 10 en 10. | Alta | HU-22 · HU_25 | Prueba funcional (API) |
| RF-PAQ-05 | El sistema debe ofrecer en cada paquete las acciones ver detalle, editar y cambiar estado. | Alta | HU-22 · HU_25 | Prueba funcional (API) |
| RF-PAQ-06 | El sistema debe buscar paquetes por palabras clave en nombre, destino y descripción, sin distinguir mayúsculas ni tildes. | Media | HU-23 · HU_26 | Prueba funcional (API) |
| RF-PAQ-07 | El sistema debe mostrar un mensaje claro cuando la búsqueda no tenga resultados. | Media | HU-23 · HU_26 | Prueba de interfaz + API |
| RF-PAQ-08 | El sistema debe permitir editar todos los datos de un paquete con el formulario precargado y las mismas validaciones de la creación. | Alta | HU-24 · HU_27 | Prueba funcional (API) |
| RF-PAQ-09 | El sistema debe impedir reducir la capacidad por debajo de los cupos reservados. | Alta | HU-24 · HU_27 | Prueba funcional (API) |
| RF-PAQ-10 | El sistema debe permitir cancelar la edición sin guardar cambios. | Alta | HU-24 · HU_27 | Prueba funcional (API) |
| RF-PAQ-11 | El sistema debe aplicar el nuevo precio solo a las reservas creadas después del cambio. | Alta | HU-24 · HU_27 | Prueba funcional (API) |
| RF-PAQ-12 | El sistema debe mostrar el detalle del paquete con precio desglosado, servicios incluidos y su proveedor, fechas, capacidad, cupos disponibles, itinerario y estado. | Media | HU-25 · HU_28 | Prueba de interfaz + API |
| RF-PAQ-13 | El sistema debe permitir cambiar el estado de un paquete desde el listado o el detalle, con confirmación y mensaje de resultado. | Alta | HU-26 · HU_29 | Prueba de interfaz + API |
| RF-PAQ-14 | El sistema debe exigir al menos un servicio incluido y un itinerario activo para publicar un paquete. | Alta | HU-26 · HU_29 | Prueba funcional (API) |
| RF-PAQ-15 | El sistema debe impedir inactivar paquetes con reservas confirmadas futuras. | Alta | HU-26 · HU_29 | Prueba funcional (API) |
| RF-PAQ-16 | El sistema debe reflejar el cambio de estado inmediatamente en el listado, en las búsquedas y en el catálogo. | Alta | HU-26 · HU_29 | Prueba de interfaz + API |
| RF-PAQ-17 | El sistema debe permitir asociar a un paquete servicios de proveedores con tipo, descripción y precio incluido. | Alta | HU-27 · Inferida (ficha) | Prueba funcional (API) |
| RF-PAQ-18 | El sistema debe permitir asociar solo servicios de proveedores activos con contrato vigente en las fechas del paquete. | Alta | HU-27 · Inferida (ficha) | Prueba funcional (API) |
| RF-PAQ-19 | El sistema debe permitir retirar servicios del paquete manteniendo al menos uno en los paquetes publicados. | Alta | HU-27 · Inferida (ficha) | Prueba funcional (API) |
| RF-PAQ-20 | El sistema debe mostrar públicamente los paquetes publicados vigentes con nombre, destino, fechas, precio por persona y cupos disponibles. | Alta | HU-28 · Inferida (ficha) | Prueba de interfaz + API |
| RF-PAQ-21 | El sistema debe permitir filtrar el catálogo por destino, tipo de destino, rango de fechas y precio máximo. | Alta | HU-28 · Inferida (ficha) | Prueba funcional (API) |
| RF-PAQ-22 | El sistema debe marcar como agotados los paquetes sin cupos e impedir su reserva. | Alta | HU-28 · Inferida (ficha) | Prueba funcional (API) |
| RF-PAQ-23 | El sistema debe mostrar en el detalle público los servicios incluidos, el itinerario y las políticas. | Alta | HU-28 · Inferida (ficha) | Prueba de interfaz + API |

### 4.5 Itinerarios

**4.5.1 Descripción y prioridad**

Permite crear itinerarios detallados para cada paquete turístico, con tipo, duración, fechas, precio por persona y el programa de actividades por día y hora. **Prioridad: Alta.**

Actores: Administrador, Cliente. Historias: HU-29, HU-30, HU-31, HU-32, HU-33, HU-34, HU-35. Depende de: 004-paquetes-turisticos. Spec: `specs/005-itinerarios/spec.md`.

**4.5.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-29 | Administrador solicita crear un itinerario para un paquete con nombre, tipo, actividades, duración, fechas y precio por persona | El sistema lo guarda y muestra «Itinerario creado». |
| HU-30 | Administrador solicita ver la lista de itinerarios con su información principal | Veo nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados de 10 en 10, con acciones Ver, Editar y Cambiar estado. |
| HU-31 | Administrador solicita buscar itinerarios por nombre o destino | Veo los itinerarios que coinciden con nombre, precio, destino del paquete, estado y botón Ver detalles. |
| HU-32 | Administrador solicita editar los datos de un itinerario | El formulario se carga con los datos actuales. |
| HU-33 | Administrador o Cliente solicita ver todos los datos de un itinerario | Veo nombre, paquete, descripción, tipo, duración, fechas, precio por persona, estado y las actividades agrupadas por día con su horario y lugar. |
| HU-34 | Administrador solicita activar o inactivar un itinerario | Queda visible en el detalle del paquete para los clientes. |
| HU-35 | Administrador solicita programar las actividades de cada día del itinerario con hora de inicio, hora de fin y lugar | La actividad queda programada y aparece en el detalle. |

**4.5.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-ITI-01 | El sistema debe permitir crear itinerarios asociados a un paquete con nombre (≤100, sin HTML), descripción (≤500), tipo, actividades (mínimo una), duración (1–30 días), fechas, precio por persona y estado. | Alta | HU-29 · HU_30 | Prueba funcional (API) |
| RF-ITI-02 | El sistema debe validar que la duración coincida con el rango de fechas y que este quede dentro de las fechas del paquete. | Alta | HU-29 · HU_30 | Prueba funcional (API) |
| RF-ITI-03 | El sistema debe mostrar confirmación al guardar y llevar al listado o a la edición del itinerario. | Alta | HU-29 · HU_30 | Prueba de interfaz + API |
| RF-ITI-04 | El sistema debe listar los itinerarios con nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados y filtrables por paquete y estado. | Media | HU-30 · HU_31 | Prueba funcional (API) |
| RF-ITI-05 | El sistema debe buscar itinerarios por palabras clave en nombre y destino del paquete y mostrar un mensaje cuando no haya resultados. | Media | HU-31 · HU_32 | Prueba de interfaz + API |
| RF-ITI-06 | El sistema debe permitir editar un itinerario con el formulario precargado y las validaciones de la creación. | Media | HU-32 · HU_33 | Prueba funcional (API) |
| RF-ITI-07 | El sistema debe permitir cancelar la edición sin guardar. | Media | HU-32 · HU_33 | Prueba funcional (API) |
| RF-ITI-08 | El sistema debe mostrar el detalle del itinerario con las actividades agrupadas por día, horario y lugar. | Media | HU-33 · HU_34 | Prueba de interfaz + API |
| RF-ITI-09 | El sistema debe mostrar a los clientes solo itinerarios activos de paquetes publicados. | Media | HU-33 · HU_34 | Prueba de interfaz + API |
| RF-ITI-10 | El sistema debe permitir cambiar el estado de un itinerario con confirmación y reflejarlo de inmediato en listados y catálogo. | Media | HU-34 · HU_35 | Prueba de interfaz + API |
| RF-ITI-11 | El sistema debe exigir actividades en todos los días para activar un itinerario. | Media | HU-34 · HU_35 | Prueba funcional (API) |
| RF-ITI-12 | El sistema debe permitir registrar, editar y eliminar actividades del itinerario con día, hora de inicio, hora de fin, actividad, lugar y servicio de proveedor opcional. | Alta | HU-35 · Inferida (ficha) | Prueba funcional (API) |
| RF-ITI-13 | El sistema debe impedir actividades superpuestas en el mismo día y días fuera de la duración del itinerario. | Alta | HU-35 · Inferida (ficha) | Prueba funcional (API) |

### 4.6 Proveedores

**4.6.1 Descripción y prioridad**

Centraliza la información de hoteles, aerolíneas, empresas de transporte, guías turísticos y otros proveedores, y los servicios que ofrecen, para controlar las relaciones comerciales. **Prioridad: Alta.**

Actores: Administrador. Historias: HU-36, HU-37, HU-38, HU-39, HU-40. Depende de: 001-roles-permisos. Spec: `specs/006-proveedores/spec.md`.

**4.6.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-36 | Administrador solicita registrar un proveedor con nombre, NIT, tipo, contacto y dirección | El sistema crea el proveedor activo y muestra «Proveedor añadido exitosamente». |
| HU-37 | Administrador solicita ver y filtrar la lista de proveedores | Veo nombre, tipo, contacto, teléfono, estado y estado del contrato, paginados. |
| HU-38 | Administrador solicita modificar los datos de un proveedor | El sistema guarda el cambio y muestra «Cambios guardados exitosamente». |
| HU-39 | Administrador solicita activar o inactivar un proveedor | Deja de ofrecerse en las asignaciones. |
| HU-40 | Administrador solicita registrar los servicios que ofrece cada proveedor con su tarifa | El servicio queda activo y disponible para asociarlo a paquetes. |

**4.6.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-PRO-01 | El sistema debe permitir registrar proveedores con nombre, NIT, tipo, RNT opcional, contacto, teléfono, correo, dirección y ciudad. | Alta | HU-36 · HU_39 | Prueba funcional (API) |
| RF-PRO-02 | El sistema debe validar los campos obligatorios y la unicidad del NIT. | Alta | HU-36 · HU_39 | Prueba funcional (API) |
| RF-PRO-03 | El sistema debe confirmar el registro con un mensaje. | Alta | HU-36 · HU_39 | Prueba funcional (API) |
| RF-PRO-04 | El sistema debe listar los proveedores con nombre, tipo, contacto, estado y estado del contrato, con búsqueda por nombre o NIT y filtros por tipo y estado. | Alta | HU-37 · HU_40 | Prueba funcional (API) |
| RF-PRO-05 | El sistema debe informar cuando no haya proveedores disponibles con los filtros aplicados. | Alta | HU-37 · HU_40 | Prueba funcional (API) |
| RF-PRO-06 | El sistema debe mostrar el detalle del proveedor con sus servicios, contratos y transportes. | Alta | HU-37 · HU_40 | Prueba de interfaz + API |
| RF-PRO-07 | El sistema debe permitir editar los datos de un proveedor con las validaciones del registro. | Media | HU-38 · HU_41 | Prueba funcional (API) |
| RF-PRO-08 | El sistema debe confirmar la actualización con un mensaje. | Media | HU-38 · HU_41 | Prueba funcional (API) |
| RF-PRO-09 | El sistema debe permitir cambiar el estado de un proveedor con confirmación. | Media | HU-39 · Inferida (ficha) | Prueba funcional (API) |
| RF-PRO-10 | El sistema debe impedir inactivar proveedores con servicios en paquetes publicados o transportes programados futuros. | Media | HU-39 · Inferida (ficha) | Prueba funcional (API) |
| RF-PRO-11 | El sistema debe permitir registrar, editar e inactivar servicios de un proveedor con nombre, tipo, tarifa y unidad. | Media | HU-40 · Inferida (ficha) | Prueba funcional (API) |
| RF-PRO-12 | El sistema debe ofrecer para los paquetes solo servicios activos de proveedores activos. | Media | HU-40 · Inferida (ficha) | Prueba funcional (API) |

### 4.7 Contratos con proveedores

**4.7.1 Descripción y prioridad**

Administra los contratos y acuerdos con los proveedores (vigencia, condiciones, tarifas pactadas) y sus otrosíes, para garantizar condiciones favorables de servicio y costos y asignar solo proveedores con contrato vigente. **Prioridad: Alta.**

Actores: Administrador. Historias: HU-41, HU-42, HU-43, HU-44. Depende de: 006-proveedores. Spec: `specs/007-contratos/spec.md`.

**4.7.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-41 | Administrador solicita registrar un contrato con proveedor, fechas de inicio y fin y condiciones | El sistema lo crea con código único y muestra «Contrato añadido exitosamente». |
| HU-42 | Administrador solicita ver la lista de contratos con su proveedor, fechas y estado | Veo código, proveedor, fecha de inicio, fecha de fin y estado (en ejecución, finalizado, terminado anticipadamente). |
| HU-43 | Administrador solicita modificar un contrato o registrarle un otrosí | El sistema lo guarda, actualiza la vigencia y muestra «Otrosí registrado exitosamente». |
| HU-44 | Administrador solicita recibir un aviso cuando un contrato esté por vencer | El sistema crea una alerta en el tablero y envía un correo al Administrador. |

**4.7.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-CON-01 | El sistema debe permitir registrar contratos con proveedor, fecha de inicio, fecha de fin, condiciones, valor pactado opcional y documento PDF opcional. | Alta | HU-41 · HU_42 | Prueba funcional (API) |
| RF-CON-02 | El sistema debe validar campos obligatorios y que la fecha de fin sea posterior a la de inicio. | Alta | HU-41 · HU_42 | Prueba funcional (API) |
| RF-CON-03 | El sistema debe impedir contratos superpuestos en el tiempo para el mismo proveedor. | Alta | HU-41 · HU_42 | Prueba funcional (API) |
| RF-CON-04 | El sistema debe listar los contratos con proveedor, fechas y estado calculado, con filtros por proveedor, rango de fechas y estado. | Media | HU-42 · HU_43 | Prueba funcional (API) |
| RF-CON-05 | El sistema debe informar cuando no haya contratos que cumplan el filtro. | Media | HU-42 · HU_43 | Prueba funcional (API) |
| RF-CON-06 | El sistema debe permitir editar las condiciones de un contrato y registrar otrosíes numerados con fecha, descripción, nueva fecha de fin opcional y documento. | Media | HU-43 · HU_44 | Prueba funcional (API) |
| RF-CON-07 | El sistema debe recalcular la vigencia del contrato con el último otrosí. | Media | HU-43 · HU_44 | Prueba funcional (API) |
| RF-CON-08 | El sistema debe impedir otrosíes sobre contratos finalizados. | Media | HU-43 · HU_44 | Prueba funcional (API) |
| RF-CON-09 | El sistema debe alertar diariamente los contratos que vencen en los próximos 30 días y los vencidos con servicios en uso. | Baja | HU-44 · Inferida (ficha) | Prueba funcional (API) |

### 4.8 Transporte

**4.8.1 Descripción y prioridad**

Gestiona los medios de transporte de los proveedores (tipo de vehículo, capacidad, disponibilidad) y su programación para los paquetes, validando que el proveedor esté activo y con contrato vigente. **Prioridad: Alta.**

Actores: Administrador. Historias: HU-45, HU-46, HU-47, HU-48, HU-49. Depende de: 006-proveedores, 007-contratos, 004-paquetes-turisticos. Spec: `specs/008-transporte/spec.md`.

**4.8.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-45 | Administrador solicita registrar un transporte con su proveedor, tipo de vehículo, capacidad y disponibilidad | El sistema crea el transporte disponible y muestra «Transporte añadido exitosamente». |
| HU-46 | Administrador solicita ver y filtrar la lista de transportes | Veo proveedor, tipo de vehículo, placa, capacidad, disponibilidad y paquetes asignados, paginados. |
| HU-47 | Administrador solicita ver los proveedores de transporte con el estado de su contrato | Veo cada proveedor con estado (activo/inactivo), contrato vigente y fecha de vencimiento. |
| HU-48 | Administrador solicita modificar los datos o la disponibilidad de un transporte, o inactivarlo | El sistema lo guarda y lista las programaciones futuras afectadas. |
| HU-49 | Administrador solicita asignar un transporte a un paquete con fecha y hora de salida, punto de encuentro y regreso | La programación queda creada y se ofrece al reservar el paquete. |

**4.8.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-TRA-01 | El sistema debe permitir registrar transportes con proveedor, tipo de vehículo, placa o código, capacidad y disponibilidad. | Alta | HU-45 · HU_36 | Prueba funcional (API) |
| RF-TRA-02 | El sistema debe validar campos obligatorios y la unicidad de la placa por proveedor. | Alta | HU-45 · HU_36 | Prueba funcional (API) |
| RF-TRA-03 | El sistema debe permitir registrar transportes solo para proveedores activos con contrato en ejecución. | Alta | HU-45 · HU_36 | Prueba funcional (API) |
| RF-TRA-04 | El sistema debe listar los transportes con proveedor, tipo, placa, capacidad, disponibilidad y paquetes asignados, con filtros por tipo, disponibilidad, proveedor y paquete. | Alta | HU-46 · HU_37 | Prueba funcional (API) |
| RF-TRA-05 | El sistema debe mostrar el detalle de un transporte con sus programaciones. | Alta | HU-46 · HU_37 | Prueba de interfaz + API |
| RF-TRA-06 | El sistema debe listar los proveedores de transporte con el estado de su contrato y la fecha de vencimiento, filtrables por estado del contrato. | Alta | HU-47 · HU_38 | Prueba funcional (API) |
| RF-TRA-07 | El sistema debe indicar que un proveedor sin contrato vigente no está disponible para asignaciones y bloquearlas. | Alta | HU-47 · HU_38 | Prueba funcional (API) |
| RF-TRA-08 | El sistema debe permitir editar los datos y la disponibilidad de un transporte, sin reducir la capacidad por debajo de los cupos asignados. | Media | HU-48 · Inferida (ficha) | Prueba funcional (API) |
| RF-TRA-09 | El sistema debe permitir inactivar transportes sin programaciones futuras. | Media | HU-48 · Inferida (ficha) | Prueba funcional (API) |
| RF-TRA-10 | El sistema debe permitir programar transportes para un paquete con fecha y hora de salida, punto de encuentro, fecha de regreso y cupos. | Alta | HU-49 · Inferida (ficha) | Prueba funcional (API) |
| RF-TRA-11 | El sistema debe impedir programaciones que se crucen para el mismo transporte o que queden fuera del contrato vigente del proveedor. | Alta | HU-49 · Inferida (ficha) | Prueba funcional (API) |

### 4.9 Reservas

**4.9.1 Descripción y prioridad**

Permite a los clientes reservar paquetes con su transporte y pasajeros en un flujo unificado, y al personal supervisar, modificar y cancelar reservas desde un panel centralizado, evitando sobreventa. **Prioridad: Alta.**

Actores: Cliente, Administrador. Historias: HU-50, HU-51, HU-52, HU-53, HU-54. Depende de: 004-paquetes-turisticos, 008-transporte. Spec: `specs/009-reservas/spec.md`.

**4.9.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-50 | Cliente solicita reservar un paquete y su transporte en un solo formulario, agregando los pasajeros | El sistema crea la reserva pendiente con código, valor total calculado y descuenta los cupos. |
| HU-51 | Administrador solicita ver todas las reservas en un panel con filtros y alertas | Veo código, cliente, paquete, fechas de viaje, pasajeros, valor, estado y alertas visuales: documentación incompleta (rojo), pago pendiente (amarillo) y cambios recientes (azul). |
| HU-52 | Administrador solicita confirmar, editar, reasignar proveedor o cancelar una reserva desde el panel | Pasa a confirmada y el cliente recibe la confirmación con el voucher. |
| HU-53 | Cliente solicita ver mis reservas y generar un informe PDF de cada viaje | Veo las activas e históricas con código, paquete, fechas, estado y el botón «Generar informe» con ícono de PDF. |
| HU-54 | Cliente solicita cancelar una reserva antes del viaje | Pasa a cancelada, se liberan los cupos y veo la política aplicada (reembolso o penalidad según TBD-04). |

**4.9.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-RES-01 | El sistema debe permitir al Cliente reservar un paquete publicado en un formulario de pasos (paquete, transporte, pasajeros, resumen) con mínimo un pasajero y máximo los cupos disponibles. | Alta | HU-50 · HU_46 | Prueba funcional (API) |
| RF-RES-02 | El sistema debe autocompletar los datos del cliente como pasajero principal, permitiendo editarlos. | Alta | HU-50 · HU_46 | Prueba funcional (API) |
| RF-RES-03 | El sistema debe validar datos completos de todos los pasajeros y la compatibilidad de fechas del transporte con el paquete. | Alta | HU-50 · HU_46 | Prueba funcional (API) |
| RF-RES-04 | El sistema debe calcular el valor total en el servidor y descontar cupos del paquete y del transporte en la misma transacción, rechazando la reserva si no hay cupos. | Alta | HU-50 · HU_46 | Prueba funcional (API) |
| RF-RES-05 | El sistema debe mostrar un resumen con pasajeros, servicios, valor y políticas antes de confirmar, y emitir el comprobante de la reserva. | Alta | HU-50 · HU_46 | Prueba de interfaz + API |
| RF-RES-06 | El sistema debe mostrar un panel de reservas con filtros por fechas de viaje, estado, destino, proveedor y cliente. | Alta | HU-51 · HU_45 | Prueba de interfaz + API |
| RF-RES-07 | El sistema debe señalar visualmente las reservas con documentación incompleta, pago pendiente y cambios recientes. | Alta | HU-51 · HU_45 | Prueba funcional (API) |
| RF-RES-08 | El sistema debe ofrecer desde cada reserva el contacto con el cliente por WhatsApp o correo con datos precargados y el reenvío del voucher. | Alta | HU-51 · HU_45 | Prueba funcional (API) |
| RF-RES-09 | El sistema debe permitir confirmar reservas pendientes y notificar al cliente con el voucher. | Alta | HU-52 · HU_45 | Prueba funcional (entorno de pruebas de correo) |
| RF-RES-10 | El sistema debe permitir editar fechas, pasajeros y servicios adicionales y reasignar proveedor de una reserva, revalidando cupos y recalculando el valor. | Alta | HU-52 · HU_45 | Prueba funcional (API) |
| RF-RES-11 | El sistema debe impedir cambios que generen sobreventa o fechas incoherentes. | Alta | HU-52 · HU_45 | Prueba funcional (API) |
| RF-RES-12 | El sistema debe permitir cancelar reservas con motivo, liberar los cupos y notificar al cliente opcionalmente. | Alta | HU-52 · HU_45 | Prueba funcional (entorno de pruebas de correo) |
| RF-RES-13 | El sistema debe listar al Cliente sus reservas activas e históricas con acceso al detalle. | Media | HU-53 · HU_47 | Prueba funcional (API) |
| RF-RES-14 | El sistema debe generar el informe PDF de una reserva con encabezado, viaje, itinerario diario, transporte, alojamiento y documentación requerida. | Media | HU-53 · HU_47 | Prueba funcional (API) |
| RF-RES-15 | El sistema debe restringir la consulta y el informe a las reservas del propio cliente. | Media | HU-53 · HU_47 | Prueba funcional (API) |
| RF-RES-16 | El sistema debe permitir al Cliente cancelar sus reservas pendientes o confirmadas antes de la fecha de viaje, con motivo, liberando cupos. | Media | HU-54 · Inferida (ficha) | Prueba funcional (API) |
| RF-RES-17 | El sistema debe mostrar la política de cancelación aplicada y marcar la cancelación en el panel del personal. | Media | HU-54 · Inferida (ficha) | Prueba de interfaz + API |

### 4.10 Confirmaciones y notificaciones automáticas

**4.10.1 Descripción y prioridad**

Envía automáticamente a los clientes la confirmación de su reserva, los recordatorios antes del viaje y los avisos de cambios o cancelaciones, con plantillas editables y registro de cada envío. **Prioridad: Alta.**

Actores: Administrador, Cliente. Historias: HU-55, HU-56, HU-57, HU-58. Depende de: 009-reservas. Spec: `specs/010-notificaciones/spec.md`.

**4.10.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-55 | Administrador solicita activar o desactivar las notificaciones y editar sus plantillas | No se envía ninguna notificación automática hasta encenderlo. |
| HU-56 | Cliente solicita recibir automáticamente la confirmación de mi reserva por correo | Recibo en menos de 2 minutos un correo con el resumen de la reserva, el voucher en PDF adjunto y los próximos pasos. |
| HU-57 | Cliente solicita recibir un recordatorio 48 horas antes del viaje y avisos inmediatos de cambios o cancelaciones | Recibo el recordatorio con itinerario, documentación requerida y contacto de emergencia. |
| HU-58 | Administrador solicita ver el historial de notificaciones enviadas y reenviar las fallidas | Veo fecha, tipo, destinatario, reserva y estado (éxito/fallo), con filtro por estado. |

**4.10.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-NOT-01 | El sistema debe permitir activar y desactivar las notificaciones automáticas de forma global y por tipo (confirmación, recordatorio, cambio, cancelación). | Media | HU-55 · SIN-CODIGO-F156 | Prueba funcional (entorno de pruebas de correo) |
| RF-NOT-02 | El sistema debe permitir editar el asunto y el cuerpo de cada plantilla con variables permitidas y validar las variables al guardar. | Media | HU-55 · SIN-CODIGO-F156 | Prueba funcional (API) |
| RF-NOT-03 | El sistema debe enviar automáticamente al cliente, al confirmarse una reserva, un correo con el resumen, el voucher en PDF y los próximos pasos. | Alta | HU-56 · SIN-CODIGO-F156 | Prueba funcional (entorno de pruebas de correo) |
| RF-NOT-04 | El sistema debe reintentar hasta 3 veces los envíos fallidos y registrar el resultado. | Alta | HU-56 · SIN-CODIGO-F156 | Prueba funcional (API) |
| RF-NOT-05 | El sistema debe enviar un recordatorio 48 horas antes de la salida con itinerario, documentación requerida y contacto de emergencia. | Media | HU-57 · SIN-CODIGO-F156 | Prueba funcional (entorno de pruebas de correo) |
| RF-NOT-06 | El sistema debe enviar un aviso inmediato al cliente cuando su reserva se modifique o cancele. | Media | HU-57 · SIN-CODIGO-F156 | Prueba funcional (entorno de pruebas de correo) |
| RF-NOT-07 | El sistema debe registrar cada envío con fecha, tipo, destinatario, reserva, estado y error, y mostrarlo con filtros. | Media | HU-58 · SIN-CODIGO-F156 | Prueba de interfaz + API |
| RF-NOT-08 | El sistema debe permitir reenviar las notificaciones fallidas. | Media | HU-58 · SIN-CODIGO-F156 | Prueba funcional (entorno de pruebas de correo) |

### 4.11 Ventas y pagos

**4.11.1 Descripción y prioridad**

Formaliza el cobro de las reservas confirmadas: registra la venta, los pagos y abonos con diferentes métodos, emite comprobantes y permite consultar el historial y conciliar la caja. **Prioridad: Alta.**

Actores: Administrador, Cliente. Historias: HU-59, HU-60, HU-61, HU-62. Depende de: 009-reservas. Spec: `specs/011-ventas-pagos/spec.md`.

**4.11.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-59 | Administrador solicita registrar la venta de una reserva confirmada | El sistema la crea pendiente con monto $ 5.000.000, fecha y hora automáticas y saldo igual al monto. |
| HU-60 | Administrador solicita registrar pagos o abonos de una venta con tarjeta, transferencia o efectivo | El saldo queda en $ 3.000.000 y se emite el comprobante del abono. |
| HU-61 | Administrador solicita consultar las ventas por rango de fechas | Veo fecha, reserva, cliente, monto, saldo, método de los pagos y estado, con el total vendido y el total recaudado. |
| HU-62 | Administrador solicita anular una venta registrada por error o por cancelación de la reserva | Queda anulada y deja de sumar en el historial. |

**4.11.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-VEN-01 | El sistema debe registrar ventas sobre reservas confirmadas con monto igual al valor de la reserva y fecha de venta automática. | Alta | HU-59 · HU_48 | Prueba funcional (API) |
| RF-VEN-02 | El sistema debe impedir ventas de reservas no confirmadas y más de una venta activa por reserva. | Alta | HU-59 · HU_48 | Prueba funcional (API) |
| RF-VEN-03 | El sistema debe generar un comprobante de pago descargable en PDF. | Alta | HU-59 · HU_48 | Prueba funcional (API) |
| RF-VEN-04 | El sistema debe registrar pagos y abonos de una venta con método (tarjeta, transferencia o efectivo), valor, referencia y resultado. | Alta | HU-60 · HU_49 | Prueba funcional (API) |
| RF-VEN-05 | El sistema debe mantener la venta pendiente y mostrar el motivo cuando un pago sea rechazado, permitiendo reintentar con otro método sin duplicar la venta. | Alta | HU-60 · HU_49 | Prueba de interfaz + API |
| RF-VEN-06 | El sistema debe impedir pagos que superen el saldo y marcar la venta como pagada cuando el saldo llegue a cero. | Alta | HU-60 · HU_49 | Prueba funcional (API) |
| RF-VEN-07 | El sistema debe listar las ventas con fecha, reserva, cliente, monto, saldo, métodos de pago y estado, filtrables por rango de fechas, estado y método. | Media | HU-61 · HU_50 | Prueba funcional (API) |
| RF-VEN-08 | El sistema debe mostrar los totales vendido y recaudado del filtro y exportarlo a CSV. | Media | HU-61 · HU_50 | Prueba de interfaz + API |
| RF-VEN-09 | El sistema debe permitir anular ventas con motivo obligatorio, registrando usuario y fecha. | Media | HU-62 · Inferida (ficha) | Prueba funcional (API) |
| RF-VEN-10 | El sistema debe registrar el reembolso pendiente cuando la venta anulada tenga pagos aprobados. | Media | HU-62 · Inferida (ficha) | Prueba funcional (API) |

### 4.12 Relación con clientes (CRM)

**4.12.1 Descripción y prioridad**

Registra y gestiona la información de los clientes, sus preferencias, interacciones, clasificación por intereses e historial de reservas, y atiende sus peticiones, quejas y reclamos. **Prioridad: Media.**

Actores: Administrador, Cliente. Historias: HU-63, HU-64, HU-65, HU-66, HU-67, HU-68. Depende de: 002-gestion-usuarios, 009-reservas. Spec: `specs/012-crm-clientes/spec.md`.

**4.12.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-63 | Administrador solicita registrar las interacciones con un cliente (llamada, correo, reunión, encuesta, WhatsApp) | El sistema la guarda con la fecha y hora automáticas y el usuario que la registró. |
| HU-64 | Administrador solicita asignar categorías de interés a los clientes y filtrarlos por categoría | Quedan en su ficha. |
| HU-65 | Administrador solicita ver en una sola vista las interacciones y las reservas de un cliente | Veo en una sola vista sus datos, categorías, reservas (paquete, fechas, estado, valor), ventas, interacciones, PQR y encuestas, ordenados por fecha. |
| HU-66 | Administrador o Cliente solicita registrar y actualizar los datos y preferencias del cliente | Se crea su ficha sin usuario. |
| HU-67 | Cliente solicita radicar una petición, queja, reclamo o sugerencia, opcionalmente asociada a una reserva | El sistema le asigna un número de radicado, me lo muestra y me lo envía por correo. |
| HU-68 | Administrador solicita gestionar y responder las PQR de los clientes | Las veo con radicado, cliente, tipo, días transcurridos y estado, resaltando las que superan 10 días. |

**4.12.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-CRM-01 | El sistema debe registrar interacciones con cliente, tipo, descripción y resultado, asignando automáticamente fecha, hora y usuario. | Media | HU-63 · HU_51 | Prueba funcional (API) |
| RF-CRM-02 | El sistema debe permitir crear categorías de interés y asignar una o más a cada cliente. | Media | HU-64 · HU_52 | Prueba funcional (API) |
| RF-CRM-03 | El sistema debe filtrar clientes por categoría y exportar el listado para campañas. | Media | HU-64 · HU_52 | Prueba de interfaz + API |
| RF-CRM-04 | El sistema debe mostrar en una vista el historial del cliente con reservas, ventas, interacciones, PQR y encuestas ordenados por fecha. | Media | HU-65 · HU_53 | Prueba de interfaz + API |
| RF-CRM-05 | El sistema debe permitir registrar fichas de cliente con documento, nombre, correo, celular, fecha de nacimiento, ciudad, preferencias y autorización de datos, con o sin cuenta de usuario. | Alta | HU-66 · Inferida (ficha) | Prueba funcional (API) |
| RF-CRM-06 | El sistema debe impedir fichas duplicadas por documento y vincular la ficha a la cuenta cuando el cliente se registre. | Alta | HU-66 · Inferida (ficha) | Prueba funcional (API) |
| RF-CRM-07 | El sistema debe permitir al Cliente actualizar sus datos de contacto y preferencias. | Alta | HU-66 · Inferida (ficha) | Prueba funcional (API) |
| RF-CRM-08 | El sistema debe listar y buscar clientes por documento, nombre o correo. | Alta | HU-66 · Inferida (ficha) | Prueba funcional (API) |
| RF-CRM-09 | El sistema debe permitir al Cliente radicar PQR con tipo, descripción y reserva opcional, asignando un número de radicado. | Media | HU-67 · Inferida (ficha) | Prueba funcional (API) |
| RF-CRM-10 | El sistema debe enviar al cliente el radicado por correo y mostrarle el estado y la respuesta de sus PQR. | Media | HU-67 · Inferida (ficha) | Prueba de interfaz + API |
| RF-CRM-11 | El sistema debe mostrar la bandeja de PQR con días transcurridos y resaltar las que superen 10 días. | Media | HU-68 · Inferida (ficha) | Prueba de interfaz + API |
| RF-CRM-12 | El sistema debe permitir responder una PQR, notificando la respuesta al cliente, y cerrarla. | Media | HU-68 · Inferida (ficha) | Prueba funcional (entorno de pruebas de correo) |

### 4.13 Medición del desempeño

**4.13.1 Descripción y prioridad**

Recopila la retroalimentación de los clientes y genera reportes e indicadores sobre paquetes, itinerarios, transporte, reservas y ventas, para decidir precios, promociones y mejoras del servicio. **Prioridad: Media.**

Actores: Administrador, Cliente. Historias: HU-69, HU-70, HU-71, HU-72, HU-73. Depende de: 009-reservas, 011-ventas-pagos. Spec: `specs/013-desempeno/spec.md`.

**4.13.2 Secuencias de estímulo/respuesta**

| HU | Estímulo del actor | Respuesta del sistema |
|---|---|---|
| HU-69 | Administrador solicita enviar encuestas de satisfacción y recibir comentarios de los clientes | El cliente recibe un enlace a la encuesta de satisfacción (calificación de 1 a 5 por aspecto y comentario). |
| HU-70 | Administrador solicita analizar los comentarios y calificaciones por paquete, proveedor y aspecto | Veo el promedio por aspecto, por paquete y por proveedor y su evolución mensual en gráficos. |
| HU-71 | Administrador solicita generar informes sobre la ejecución de paquetes, itinerarios y transporte con métricas y recomendaciones | Veo las métricas con gráficos y un campo para escribir recomendaciones. |
| HU-72 | Administrador solicita generar reportes diarios o semanales de reservas, ingresos y cancelaciones, y por proveedor | Veo reservas confirmadas, ingresos recaudados y cancelaciones por día. |
| HU-73 | Administrador solicita ver en un tablero los indicadores clave de la agencia | Veo reservas del mes, ingresos del mes frente al mes anterior, ocupación de cupos por paquete, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer. |

**4.13.3 Requerimientos funcionales**

| ID | Requerimiento | Prioridad | Fuente | Verificación |
|---|---|---|---|---|
| RF-DES-01 | El sistema debe invitar a una encuesta de satisfacción a los clientes de reservas finalizadas, con calificaciones de 1 a 5 por aspecto y comentario. | Media | HU-69 · HU_67 | Prueba funcional (API) |
| RF-DES-02 | El sistema debe permitir responder de forma anónima o identificada, una sola vez por reserva. | Media | HU-69 · HU_67 | Prueba funcional (API) |
| RF-DES-03 | El sistema debe proteger la confidencialidad de la retroalimentación mostrando los datos del cliente solo cuando no es anónima. | Media | HU-69 · HU_67 | Prueba funcional (API) |
| RF-DES-04 | El sistema debe mostrar el promedio de calificaciones por aspecto, paquete y proveedor y su evolución mensual en gráficos. | Baja | HU-70 · HU_68 | Prueba de interfaz + API |
| RF-DES-05 | El sistema debe permitir categorizar los comentarios y filtrarlos por categoría. | Baja | HU-70 · HU_68 | Prueba funcional (API) |
| RF-DES-06 | El sistema debe resaltar como área de mejora los aspectos con promedio inferior a 3. | Baja | HU-70 · HU_68 | Prueba de interfaz + API |
| RF-DES-07 | El sistema debe generar informes personalizados por periodo y paquetes con métricas seleccionables (reservas, ocupación, ingresos, calificación, uso de transporte) y recomendaciones escritas. | Media | HU-71 · HU_69 | Prueba funcional (API) |
| RF-DES-08 | El sistema debe exportar los informes a PDF y Excel. | Media | HU-71 · HU_69 | Prueba funcional (API) |
| RF-DES-09 | El sistema debe enviar los informes por correo a los destinatarios indicados. | Media | HU-71 · HU_69 | Prueba funcional (entorno de pruebas de correo) |
| RF-DES-10 | El sistema debe generar reportes diarios y semanales de reservas confirmadas, ingresos y cancelaciones. | Media | HU-72 · HU_45 | Prueba funcional (API) |
| RF-DES-11 | El sistema debe generar el reporte de uso por proveedor (reservas y pasajeros) en un periodo. | Media | HU-72 · HU_45 | Prueba funcional (API) |
| RF-DES-12 | El sistema debe exportar los reportes a PDF, Excel y CSV. | Media | HU-72 · HU_45 | Prueba funcional (API) |
| RF-DES-13 | El sistema debe mostrar un tablero con reservas, ingresos comparados con el periodo anterior, ocupación de cupos, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer. | Media | HU-73 · Inferida (ficha) | Prueba de interfaz + API |
| RF-DES-14 | El sistema debe recalcular los indicadores según el periodo seleccionado. | Media | HU-73 · Inferida (ficha) | Prueba funcional (API) |

## 5. Otros requerimientos no funcionales

### 5.1 Requerimientos de rendimiento

| ID | Requerimiento | Prioridad | Verificación |
|---|---|---|---|
| RNF-REN-01 | La búsqueda en el catálogo de paquetes y los listados paginados deben responder en 1 s o menos (p95) con 5 000 paquetes y 50 000 reservas almacenadas (valor de referencia, TBD-06). | Alta | Prueba de carga |
| RNF-REN-02 | La confirmación de una reserva (validación de cupos y registro) debe responder en 2 s o menos (p95) con 50 usuarios concurrentes. | Alta | Prueba de carga |
| RNF-REN-03 | Las confirmaciones automáticas deben enviarse en menos de 2 minutos desde el evento que las genera. | Media | Prueba funcional |

### 5.2 Requerimientos de seguridad física / safety

| ID | Requerimiento | Prioridad | Verificación |
|---|---|---|---|
| RNF-SAF-01 | El sistema no debe permitir sobreventa: confirmar una reserva que supere los cupos disponibles del paquete o del transporte debe rechazarse, porque un viajero sin cupo queda varado en destino. | Alta | Prueba funcional |
| RNF-SAF-02 | El informe de viaje y el recordatorio deben incluir la documentación requerida (pasaporte, visa, vacunas) y el contacto de emergencia de la agencia registrados para el destino. | Media | Prueba funcional |

### 5.3 Requerimientos de seguridad informática y privacidad

| ID | Requerimiento | Prioridad | Verificación |
|---|---|---|---|
| RNF-SEG-01 | Toda comunicación en producción debe usar HTTPS con TLS 1.2 o superior. | Alta | Inspección |
| RNF-SEG-02 | Las contraseñas deben almacenarse con bcrypt (costo 10 o mayor) y nunca devolverse en respuestas ni escribirse en bitácoras. | Alta | Inspección + prueba |
| RNF-SEG-03 | Todo endpoint, salvo inicio de sesión, registro, recuperación de contraseña y catálogo público, debe exigir un token JWT válido; el token expira a las 8 horas. | Alta | Prueba funcional |
| RNF-SEG-04 | Cada operación debe verificar en el servidor el permiso del rol sobre el módulo y responder 403 cuando no lo tenga. | Alta | Prueba funcional |
| RNF-SEG-05 | Tras 5 intentos fallidos de inicio de sesión en 15 minutos para un mismo correo, el sistema debe bloquear nuevos intentos durante 15 minutos. | Alta | Prueba funcional |
| RNF-SEG-06 | Toda entrada debe validarse en el servidor, las consultas SQL deben ser parametrizadas y los campos de texto no deben aceptar etiquetas HTML. | Alta | Inspección de código |
| RNF-SEG-07 | El sistema debe registrar en bitácora (usuario, fecha, acción, registro, valores anterior y nuevo) los cambios de roles y permisos, estados de usuarios, contratos, anulaciones de ventas y cancelaciones de reservas. | Media | Inspección + prueba |
| RNF-PRI-01 | Los formularios que capturan datos personales de clientes y pasajeros deben mostrar el aviso de privacidad y exigir la autorización de tratamiento de datos (Ley 1581 de 2012). | Alta | Prueba de interfaz |
| RNF-PRI-02 | Un Cliente solo puede consultar sus propios datos, reservas, pasajeros, pagos, PQR e informes. | Alta | Prueba funcional |
| RNF-PRI-03 | La retroalimentación marcada como anónima no debe almacenar ni mostrar datos que identifiquen al cliente. | Media | Inspección + prueba |

### 5.4 Atributos de calidad de software

| ID | Requerimiento | Prioridad | Verificación |
|---|---|---|---|
| RNF-USA-01 | La interfaz debe ser usable entre 360 px y 1920 px de ancho sin desplazamiento horizontal. | Alta | Prueba de interfaz |
| RNF-USA-02 | Un cliente debe poder completar una reserva en un flujo de máximo 4 pasos (paquete, transporte, pasajeros, resumen) con la posibilidad de volver a cualquier paso sin perder datos. | Alta | Prueba de interfaz |
| RNF-USA-03 | Los mensajes de error deben aparecer junto al campo afectado e indicar la causa y la acción correctiva. | Media | Prueba de interfaz |
| RNF-USA-04 | La interfaz debe cumplir criterios básicos de WCAG 2.1 AA: etiquetas asociadas, navegación con teclado, foco visible y contraste mínimo de 4.5:1. | Media | Inspección |
| RNF-CAL-01 | El sistema debe estar disponible el 99 % del tiempo mensual (valor de referencia, TBD-06). | Media | Monitoreo |
| RNF-CAL-02 | Debe existir una copia de seguridad diaria de la base de datos con retención de 30 días. | Media | Inspección |
| RNF-CAL-03 | Cada endpoint debe tener en la colección de pruebas al menos un caso de éxito y uno de error. | Alta | Inspección |

### 5.5 Reglas de negocio

| ID | Regla | Característica | RF que la hacen cumplir |
|---|---|---|---|
| RN-01 | El sistema arranca con los roles base Administrador y Cliente; el rol Administrador conserva siempre los permisos de roles y usuarios. | ROL | RF-ROL-01, RF-ROL-02, RF-ROL-03, RF-ROL-17, RF-ROL-18 |
| RN-02 | El nombre del rol es único (sin distinguir mayúsculas) y todo rol activo tiene al menos un módulo asignado. | ROL | RF-ROL-01, RF-ROL-02, RF-ROL-03, RF-ROL-04, RF-ROL-05, RF-ROL-17, RF-ROL-18 |
| RN-03 | No se puede inactivar un rol con usuarios activos asignados ni un rol base. | ROL | RF-ROL-08, RF-ROL-09 |
| RN-04 | El correo es único y no se puede modificar después de crear el usuario. | USR | RF-USR-01, RF-USR-02, RF-USR-03, RF-USR-08, RF-USR-09 |
| RN-05 | Un usuario inactivo o bloqueado no puede iniciar sesión; el cambio de estado exige una observación. | USR | RF-USR-12, RF-USR-13, RF-USR-14, RF-ACC-01, RF-ACC-02, RF-ACC-03, RF-ACC-04 |
| RN-06 | La contraseña debe tener entre 8 y 50 caracteres con mayúscula, minúscula, número y carácter especial. | ACC | RF-ACC-09, RF-ACC-10, RF-ACC-11, RF-ACC-12, RF-ACC-13, RF-ACC-14 |
| RN-07 | El enlace de recuperación es de un solo uso y vence a los 30 minutos. | ACC | RF-ACC-06, RF-ACC-07, RF-ACC-08, RF-ACC-09, RF-ACC-10, RF-ACC-11 |
| RN-08 | Solo los paquetes publicados con fechas vigentes y cupos disponibles aparecen en el catálogo de clientes. | PAQ | RF-PAQ-13, RF-PAQ-14, RF-PAQ-15, RF-PAQ-16, RF-PAQ-20, RF-PAQ-21, RF-PAQ-22, RF-PAQ-23 |
| RN-09 | Un paquete no puede publicarse sin al menos un servicio incluido y un itinerario activo. | PAQ | RF-PAQ-13, RF-PAQ-14, RF-PAQ-15, RF-PAQ-16 |
| RN-10 | No se puede inactivar un paquete con reservas confirmadas futuras; se debe cancelar o reubicar primero. | PAQ | RF-PAQ-13, RF-PAQ-14, RF-PAQ-15, RF-PAQ-16 |
| RN-11 | La duración en días debe coincidir con el rango de fechas del itinerario, y las fechas deben estar dentro de las del paquete. | ITI | RF-ITI-01, RF-ITI-02, RF-ITI-03, RF-ITI-06, RF-ITI-07 |
| RN-12 | Las actividades de un mismo día no pueden superponerse en horario. | ITI | RF-ITI-12, RF-ITI-13 |
| RN-13 | El NIT del proveedor es único. | PRO | RF-PRO-01, RF-PRO-02, RF-PRO-03, RF-PRO-07, RF-PRO-08 |
| RN-14 | No se puede inactivar un proveedor con servicios asociados a paquetes publicados o transportes programados futuros. | PRO | RF-PRO-09, RF-PRO-10 |
| RN-15 | Un contrato está en ejecución si la fecha actual está entre su inicio y su fin (ajustado por el último otrosí); un proveedor solo puede tener un contrato en ejecución a la vez. | CON | RF-CON-01, RF-CON-02, RF-CON-03, RF-CON-06, RF-CON-07, RF-CON-08 |
| RN-16 | Solo se registran o programan transportes de proveedores activos con contrato en ejecución en la fecha del servicio. | TRA | RF-TRA-01, RF-TRA-02, RF-TRA-03, RF-TRA-06, RF-TRA-07, RF-TRA-10, RF-TRA-11 |
| RN-17 | Un transporte no puede tener dos programaciones que se crucen en el tiempo, y los cupos asignados no superan su capacidad. | TRA | RF-TRA-10, RF-TRA-11 |
| RN-18 | El total de pasajeros de las reservas pendientes y confirmadas de un paquete no puede superar su capacidad, ni los del transporte programado su capacidad. | RES | RF-RES-01, RF-RES-02, RF-RES-03, RF-RES-04, RF-RES-05, RF-RES-09, RF-RES-10, RF-RES-11, RF-RES-12 |
| RN-19 | El valor total de la reserva es precio por persona × pasajeros + transporte; lo calcula el servidor con el precio vigente al crear la reserva. | RES | RF-RES-01, RF-RES-02, RF-RES-03, RF-RES-04, RF-RES-05 |
| RN-20 | Toda reserva tiene al menos un pasajero principal con datos completos; un mismo documento no se repite en la misma reserva. | RES | RF-RES-01, RF-RES-02, RF-RES-03, RF-RES-04, RF-RES-05 |
| RN-21 | Si el interruptor global está apagado no se envía ninguna notificación automática; cada tipo puede activarse o desactivarse por separado. | NOT | RF-NOT-01, RF-NOT-02 |
| RN-22 | Solo se registra una venta sobre una reserva confirmada y una reserva tiene como máximo una venta no anulada. | VEN | RF-VEN-01, RF-VEN-02, RF-VEN-03 |
| RN-23 | La venta queda pagada cuando la suma de pagos aprobados iguala el monto; un pago no puede superar el saldo. | VEN | RF-VEN-04, RF-VEN-05, RF-VEN-06 |
| RN-24 | Un pago rechazado no cambia el saldo y la venta continúa pendiente. | VEN | RF-VEN-04, RF-VEN-05, RF-VEN-06 |
| RN-25 | Una PQR debe responderse dentro de 15 días hábiles desde su radicación; las que superen 10 días se alertan. | CRM | RF-CRM-09, RF-CRM-10, RF-CRM-11, RF-CRM-12 |
| RN-26 | Solo se pueden calificar reservas finalizadas, una vez por reserva. | DES | RF-DES-01, RF-DES-02, RF-DES-03 |

## 6. Otros requerimientos

### 6.1 Modelo lógico de datos

Entidades y atributos que se desprenden de las historias. Es un modelo **lógico** de referencia para `/speckit.plan` (data-model.md): nombres en snake_case, claves `id_<entidad>` y columnas de auditoría `created_at` / `updated_at` en todas las tablas. El equipo puede ajustarlo en su script SQL siempre que respete las reglas de negocio.

**4.1 Roles y permisos**

*Rol* — Perfil de acceso.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_rol | INT | PK |
| nombre | VARCHAR(80) | obligatorio, único |
| descripcion | VARCHAR(250) | opcional |
| es_base | BOOLEAN | Administrador y Cliente |
| estado | ENUM('activo','inactivo') | por defecto 'activo' |
| created_at | DATETIME | fecha de creación |

*Modulo* — Módulo funcional del sistema (catálogo fijo).

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_modulo | INT | PK |
| nombre | VARCHAR(60) | único (Paquetes, Itinerarios, Proveedores, …) |
| ruta | VARCHAR(60) |  |

*Permiso* — Acceso de un rol a un módulo (tabla intermedia).

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_permiso | INT | PK |
| id_rol | INT | FK → Rol |
| id_modulo | INT | FK → Modulo |
| puede_ver | BOOLEAN |  |
| puede_crear | BOOLEAN |  |
| puede_editar | BOOLEAN |  |
| puede_cambiar_estado | BOOLEAN |  |
| estado_permiso | BOOLEAN | por defecto activo |
| UNIQUE(id_rol, id_modulo) |  |  |

**4.2 Gestión de usuarios**

*Usuario* — Cuenta de acceso.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_usuario | INT | PK |
| nombre_completo | VARCHAR(100) | obligatorio |
| correo | VARCHAR(100) | obligatorio, único, no editable |
| contrasena_hash | VARCHAR(255) | obligatorio |
| id_rol | INT | FK → Rol |
| estado | ENUM('activo','inactivo','bloqueado') | por defecto 'activo' |
| observacion | VARCHAR(100) | motivo del último cambio de estado |
| ultimo_acceso | DATETIME |  |
| created_at | DATETIME |  |

**4.3 Gestión de acceso**

*TokenRecuperacion* — Código de restablecimiento de contraseña.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_token | INT | PK |
| id_usuario | INT | FK |
| token_hash | VARCHAR(255) |  |
| expira_en | DATETIME | creación + 30 min |
| usado | BOOLEAN |  |

**4.4 Paquetes turísticos**

*PaqueteTuristico* — Producto turístico.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_paquete | INT | PK |
| nombre | VARCHAR(100) | obligatorio, único, sin HTML |
| descripcion | TEXT | obligatorio, máx. 500 |
| destino_principal | VARCHAR(80) | obligatorio |
| tipo_destino | ENUM('nacional','internacional') |  |
| precio_base | DECIMAL(12,2) | > 0, por persona |
| fecha_inicio | DATE | obligatorio |
| fecha_fin | DATE | ≥ fecha_inicio |
| capacidad_maxima | SMALLINT | 1–9999 |
| estado | ENUM('borrador','publicado','inactivo') | por defecto 'borrador' |
| created_at | DATETIME |  |
| updated_at | DATETIME |  |

*ServicioPaquete* — Servicio incluido en un paquete.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_servicio_paquete | INT | PK |
| id_paquete | INT | FK |
| tipo | ENUM('vuelo','hotel','actividad','traslado','seguro','alimentacion') |  |
| id_servicio_proveedor | INT | FK → ServicioProveedor, opcional |
| descripcion | VARCHAR(200) |  |
| precio_incluido | DECIMAL(12,2) | ≥ 0 |

**4.5 Itinerarios**

*Itinerario* — Programa de viaje de un paquete.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_itinerario | INT | PK |
| id_paquete | INT | FK → PaqueteTuristico |
| nombre | VARCHAR(100) | obligatorio, sin HTML |
| descripcion | TEXT | máx. 500 |
| tipo | ENUM('familiar','aventura','romantico','cultural') |  |
| duracion_dias | TINYINT | 1–30 |
| fecha_inicio | DATE |  |
| fecha_fin | DATE | ≥ inicio |
| precio_persona | DECIMAL(12,2) | > 0 |
| estado | ENUM('borrador','activo','inactivo') |  |

*ActividadItinerario* — Actividad programada.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_actividad_itinerario | INT | PK |
| id_itinerario | INT | FK |
| dia | TINYINT | 1..duracion_dias |
| hora_inicio | TIME |  |
| hora_fin | TIME | > hora_inicio |
| actividad | VARCHAR(100) | del catálogo de actividades |
| lugar | VARCHAR(120) |  |
| id_servicio_proveedor | INT | FK, opcional |

**4.6 Proveedores**

*Proveedor* — Prestador de servicios turísticos.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_proveedor | INT | PK |
| nombre | VARCHAR(100) | obligatorio |
| nit | VARCHAR(15) | obligatorio, único |
| tipo | ENUM('hotel','aerolinea','transporte','guia','operador','otro') |  |
| rnt | VARCHAR(20) | opcional (Registro Nacional de Turismo) |
| contacto_nombre | VARCHAR(100) |  |
| telefono | VARCHAR(15) | obligatorio |
| correo | VARCHAR(100) | obligatorio |
| direccion | VARCHAR(150) |  |
| ciudad | VARCHAR(60) |  |
| estado | ENUM('activo','inactivo') |  |

*ServicioProveedor* — Servicio que ofrece un proveedor.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_servicio_proveedor | INT | PK |
| id_proveedor | INT | FK |
| nombre | VARCHAR(100) | obligatorio |
| tipo | ENUM('vuelo','hotel','actividad','traslado','seguro','alimentacion') |  |
| tarifa | DECIMAL(12,2) | ≥ 0 |
| unidad | ENUM('persona','noche','trayecto','servicio') |  |
| estado | ENUM('activo','inactivo') |  |

**4.7 Contratos con proveedores**

*Contrato* — Acuerdo con un proveedor.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_contrato | INT | PK |
| codigo | VARCHAR(20) | único |
| id_proveedor | INT | FK |
| fecha_inicio | DATE | obligatorio |
| fecha_fin | DATE | > inicio |
| condiciones | TEXT | obligatorio |
| valor_pactado | DECIMAL(14,2) | opcional |
| documento_url | VARCHAR(255) | PDF opcional |
| estado | ENUM('en_ejecucion','finalizado','terminado_anticipadamente') | calculado por fechas salvo terminación |

*Otrosi* — Modificación de un contrato.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_otrosi | INT | PK |
| id_contrato | INT | FK |
| numero | TINYINT | consecutivo por contrato |
| fecha | DATE |  |
| descripcion | TEXT | obligatorio |
| nueva_fecha_fin | DATE | opcional |
| documento_url | VARCHAR(255) |  |

**4.8 Transporte**

*Transporte* — Medio de transporte de un proveedor.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_transporte | INT | PK |
| id_proveedor | INT | FK → Proveedor (tipo transporte o aerolínea) |
| tipo_vehiculo | ENUM('bus','buseta','van','automovil','avion','lancha') |  |
| placa_o_codigo | VARCHAR(15) | único por proveedor |
| capacidad | SMALLINT | 1–500 |
| disponibilidad | ENUM('disponible','en_servicio','mantenimiento') |  |
| estado | ENUM('activo','inactivo') |  |

*ProgramacionTransporte* — Asignación de un transporte a un paquete.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_programacion | INT | PK |
| id_transporte | INT | FK |
| id_paquete | INT | FK |
| fecha_hora_salida | DATETIME |  |
| punto_encuentro | VARCHAR(150) |  |
| fecha_hora_regreso | DATETIME |  |
| cupos_asignados | SMALLINT | ≤ capacidad |

**4.9 Reservas**

*Reserva* — Reserva de un paquete.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_reserva | INT | PK |
| codigo | VARCHAR(12) | único (p. ej. RV-2026-0154) |
| id_cliente | INT | FK → Cliente |
| id_paquete | INT | FK |
| id_programacion | INT | FK → ProgramacionTransporte, opcional |
| numero_pasajeros | TINYINT | ≥ 1 |
| valor_total | DECIMAL(12,2) | calculado |
| estado | ENUM('pendiente','confirmada','cancelada','finalizada') |  |
| documentacion_completa | BOOLEAN |  |
| motivo_cancelacion | VARCHAR(200) |  |
| created_at | DATETIME |  |

*Pasajero* — Viajero de una reserva.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_pasajero | INT | PK |
| id_reserva | INT | FK |
| nombre_completo | VARCHAR(100) |  |
| tipo_documento | ENUM('CC','TI','RC','CE','PAS') |  |
| numero_documento | VARCHAR(20) |  |
| fecha_nacimiento | DATE |  |
| telefono | VARCHAR(15) |  |
| es_principal | BOOLEAN |  |
| UNIQUE(id_reserva, numero_documento) |  |  |

**4.10 Confirmaciones y notificaciones automáticas**

*PlantillaNotificacion* — Plantilla por tipo.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_plantilla | INT | PK |
| tipo | ENUM('confirmacion','recordatorio','cambio','cancelacion') | único |
| asunto | VARCHAR(150) |  |
| cuerpo_html | TEXT | admite variables {nombre_cliente}, {codigo_reserva}, {fecha_viaje}, {paquete} |
| activa | BOOLEAN |  |

*EnvioNotificacion* — Registro de cada envío.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_envio | INT | PK |
| id_plantilla | INT | FK |
| id_reserva | INT | FK |
| destinatario | VARCHAR(100) |  |
| fecha | DATETIME |  |
| estado | ENUM('exito','fallo') |  |
| error | VARCHAR(200) |  |
| intentos | TINYINT |  |

**4.11 Ventas y pagos**

*Venta* — Cobro de una reserva.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_venta | INT | PK |
| id_reserva | INT | FK, único entre ventas no anuladas |
| monto | DECIMAL(12,2) | = valor de la reserva |
| saldo | DECIMAL(12,2) | calculado |
| fecha_venta | DATETIME |  |
| estado | ENUM('pendiente','pagada','anulada') |  |
| motivo_anulacion | VARCHAR(200) |  |

*Pago* — Pago o abono.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_pago | INT | PK |
| id_venta | INT | FK |
| metodo | ENUM('tarjeta','transferencia','efectivo') |  |
| valor | DECIMAL(12,2) | > 0, ≤ saldo |
| referencia | VARCHAR(40) | obligatoria salvo efectivo |
| resultado | ENUM('aprobado','rechazado') |  |
| motivo_rechazo | VARCHAR(150) |  |
| comprobante_numero | VARCHAR(20) | consecutivo |
| fecha | DATETIME |  |

**4.12 Relación con clientes (CRM)**

*Cliente* — Ficha del cliente.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_cliente | INT | PK |
| id_usuario | INT | FK, opcional (cliente sin cuenta) |
| tipo_documento | ENUM('CC','CE','PAS','TI') |  |
| numero_documento | VARCHAR(20) | único con tipo |
| nombre_completo | VARCHAR(100) |  |
| correo | VARCHAR(100) |  |
| celular | VARCHAR(10) |  |
| fecha_nacimiento | DATE |  |
| ciudad | VARCHAR(60) |  |
| preferencias | VARCHAR(300) |  |
| acepta_tratamiento_datos | BOOLEAN |  |

*Interaccion* — Contacto con el cliente.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_interaccion | INT | PK |
| id_cliente | INT | FK |
| tipo | ENUM('llamada','correo','reunion','encuesta','whatsapp') |  |
| descripcion | VARCHAR(500) |  |
| resultado | VARCHAR(300) |  |
| fecha_hora | DATETIME | automática |
| id_usuario | INT | FK |

*CategoriaInteres* — Categoría para clasificar clientes.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_categoria | INT | PK |
| nombre | VARCHAR(60) | único (p. ej. Caribe, Aventura, Familiar) |

*ClienteCategoria* — Clasificación (tabla intermedia).

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_cliente | INT | FK |
| id_categoria | INT | FK |
| PK compuesta |  |  |

*PQR* — Petición, queja o reclamo.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_pqr | INT | PK |
| radicado | VARCHAR(15) | único |
| id_cliente | INT | FK |
| tipo | ENUM('peticion','queja','reclamo','sugerencia') |  |
| id_reserva | INT | FK, opcional |
| descripcion | VARCHAR(1000) |  |
| estado | ENUM('radicada','en_tramite','respondida','cerrada') |  |
| respuesta | TEXT |  |
| fecha_radicacion | DATETIME |  |
| fecha_respuesta | DATETIME |  |

**4.13 Medición del desempeño**

*Encuesta* — Retroalimentación de un viaje.

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_encuesta | INT | PK |
| id_reserva | INT | FK |
| id_cliente | INT | FK, nulo si es anónima |
| anonima | BOOLEAN |  |
| calificacion_general | TINYINT | 1–5 |
| calificacion_transporte | TINYINT | 1–5 |
| calificacion_alojamiento | TINYINT | 1–5 |
| calificacion_itinerario | TINYINT | 1–5 |
| comentario | VARCHAR(1000) |  |
| categoria | VARCHAR(40) | asignada al analizar |
| fecha | DATETIME |  |

### 6.2 Requerimientos legales

Tratamiento de datos personales de clientes y pasajeros conforme a la Ley 1581 de 2012 (autorización y aviso de privacidad). Los proveedores de servicios turísticos deben registrarse con su número de Registro Nacional de Turismo (RNT) cuando aplique.

### 6.3 Internacionalización

Solo español (Colombia), moneda COP, zona horaria America/Bogota. Los nombres de destinos internacionales se registran tal como los usa la agencia.

## Apéndice A: Glosario

| Término | Definición |
|---|---|
| Paquete turístico | Producto que la agencia vende: destino, fechas, servicios incluidos (vuelo, hotel, actividades, traslados), precio por persona y capacidad máxima. |
| Itinerario | Programa detallado de un paquete: actividades por día con horario y lugar. |
| Proveedor | Hotel, aerolínea, empresa de transporte, guía u operador que presta servicios incluidos en los paquetes. |
| Contrato | Acuerdo con un proveedor con fechas de vigencia y condiciones; puede modificarse mediante otrosí. |
| Otrosí | Documento que modifica o adiciona un contrato vigente. |
| Transporte | Vehículo o servicio de un proveedor de transporte (bus, buseta, van, vuelo chárter, lancha) con capacidad, asignable a paquetes. |
| Reserva | Solicitud de un cliente para un paquete en unas fechas, con sus pasajeros y transporte; consume cupos. |
| Pasajero | Persona que viaja en una reserva; puede ser el cliente u otra persona. |
| Venta | Registro del cobro de una reserva confirmada; acumula pagos y abonos hasta quedar pagada. |
| Abono | Pago parcial aplicado a una venta. |
| Voucher | Comprobante de la reserva confirmada que el cliente presenta a los proveedores. |
| CRM | Gestión de relaciones con clientes: interacciones, clasificación por intereses e historial. |
| PQR | Petición, queja o reclamo de un cliente. |
| RNT | Registro Nacional de Turismo, obligatorio para prestadores de servicios turísticos en Colombia. |
| Spec | Especificación de una funcionalidad en formato GitHub spec-kit (`specs/NNN-modulo/spec.md`). |

## Apéndice B: Modelos de análisis

**B.1 Contrato API REST sugerido.** Base `/api/v1`, JSON, sobre de respuesta `{ ok, data, meta, error }`, autenticación Bearer JWT salvo en los endpoints públicos de acceso. Listados con `?page=1&limit=10&q=texto` y filtros propios; `meta` devuelve `{ page, limit, total }`.

*4.1 Roles y permisos*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/roles` | Crear un rol | HU-01 |
| PUT | `/api/v1/roles/:id` | Editar un rol | HU-02 |
| GET | `/api/v1/roles?page&limit&q&estado` | Listar y filtrar roles | HU-03 |
| PATCH | `/api/v1/roles/:id/estado` | Cambiar el estado de un rol | HU-04 |
| GET | `/api/v1/roles/:id` | Ver el detalle de un rol | HU-05 |
| POST | `/api/v1/roles/:id/modulos` | Asignar módulos a un rol | HU-06 |
| GET | `/api/v1/roles/:id/modulos` | Ver los módulos asociados a un rol | HU-07 |
| DELETE | `/api/v1/roles/:id/modulos/:idModulo` | Retirar un módulo de un rol | HU-08 |

*4.2 Gestión de usuarios*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/usuarios` | Crear usuarios | HU-09 |
| GET | `/api/v1/usuarios?page&limit&q&estado&rol` | Listar usuarios | HU-10 |
| GET | `/api/v1/usuarios?q` | Buscar usuarios | HU-11 |
| PUT | `/api/v1/usuarios/:id` | Editar un usuario | HU-12 |
| GET | `/api/v1/usuarios/:id` | Ver el detalle de un usuario | HU-13 |
| PATCH | `/api/v1/usuarios/:id/estado` | Cambiar el estado de un usuario | HU-14 |
| GET | `/api/v1/reportes/usuarios?rol&estado&formato` | Generar el reporte de usuarios | HU-15 |

*4.3 Gestión de acceso*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/auth/login` | Iniciar sesión | HU-16 |
| POST | `/api/v1/auth/logout` | Cerrar sesión | HU-17 |
| POST | `/api/v1/auth/recuperar` | Solicitar la recuperación de contraseña | HU-18 |
| POST | `/api/v1/auth/restablecer` | Restablecer la contraseña | HU-19 |
| POST | `/api/v1/auth/registro` | Registrarme como cliente | HU-20 |

*4.4 Paquetes turísticos*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/paquetes` | Crear un paquete turístico | HU-21 |
| GET | `/api/v1/paquetes?page&limit&estado` | Listar paquetes turísticos | HU-22 |
| GET | `/api/v1/paquetes?q` | Buscar paquetes turísticos | HU-23 |
| GET | `/api/v1/paquetes/:id` | Editar un paquete turístico | HU-24, HU-25 |
| PUT | `/api/v1/paquetes/:id` | Actualizar (paquetes) | HU-24 |
| PATCH | `/api/v1/paquetes/:id/estado` | Cambiar el estado de un paquete | HU-26 |
| POST | `/api/v1/paquetes/:id/servicios` | Asociar servicios de proveedores al paquete | HU-27 |
| DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | Inactivar (eliminación lógica) | HU-27 |
| GET | `/api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax` | Consultar el catálogo de paquetes | HU-28 |
| GET | `/api/v1/catalogo/paquetes/:id` | Consultar detalle (paquetes) | HU-28 |

*4.5 Itinerarios*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/paquetes/:id/itinerarios` | Crear un itinerario | HU-29 |
| GET | `/api/v1/itinerarios?page&limit&paquete&estado` | Listar itinerarios | HU-30 |
| GET | `/api/v1/itinerarios?q` | Buscar itinerarios | HU-31 |
| PUT | `/api/v1/itinerarios/:id` | Editar un itinerario | HU-32 |
| GET | `/api/v1/itinerarios/:id` | Ver el detalle de un itinerario | HU-33 |
| PATCH | `/api/v1/itinerarios/:id/estado` | Cambiar el estado de un itinerario | HU-34 |
| POST | `/api/v1/itinerarios/:id/actividades` | Programar las actividades día a día | HU-35 |
| PUT | `/api/v1/actividades-itinerario/:id` | Actualizar (actividades itinerario) | HU-35 |
| DELETE | `/api/v1/actividades-itinerario/:id` | Inactivar (eliminación lógica) | HU-35 |

*4.6 Proveedores*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/proveedores` | Registrar un proveedor | HU-36 |
| GET | `/api/v1/proveedores?page&limit&q&tipo&estado` | Consultar proveedores | HU-37 |
| GET | `/api/v1/proveedores/:id` | Consultar detalle (proveedores) | HU-37 |
| PUT | `/api/v1/proveedores/:id` | Actualizar un proveedor | HU-38 |
| PATCH | `/api/v1/proveedores/:id/estado` | Cambiar el estado de un proveedor | HU-39 |
| DELETE | `/api/v1/proveedores/:id` | (inactivación lógica) | HU-39 |
| GET | `/api/v1/proveedores/:id/servicios` | Registrar los servicios de un proveedor | HU-40 |
| POST | `/api/v1/proveedores/:id/servicios` | Registrar (servicios) | HU-40 |
| PUT | `/api/v1/servicios-proveedor/:id` | Actualizar (servicios proveedor) | HU-40 |

*4.7 Contratos con proveedores*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/contratos` | Registrar un contrato con un proveedor | HU-41 |
| GET | `/api/v1/contratos?page&limit&proveedor&estado&desde&hasta` | Consultar contratos | HU-42 |
| GET | `/api/v1/contratos/:id` | Consultar detalle (contratos) | HU-42 |
| PUT | `/api/v1/contratos/:id` | Actualizar un contrato o registrar un otrosí | HU-43 |
| POST | `/api/v1/contratos/:id/otrosies` | Registrar (otrosies) | HU-43 |
| GET | `/api/v1/contratos/por-vencer?dias=30` | Recibir alertas de vencimiento de contratos | HU-44 |

*4.8 Transporte*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/transportes` | Registrar un transporte | HU-45 |
| GET | `/api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete` | Consultar transportes | HU-46 |
| GET | `/api/v1/transportes/:id` | Consultar detalle (transportes) | HU-46 |
| GET | `/api/v1/proveedores?tipo=transporte&contrato=vigente|no_vigente` | Validar el contrato de los proveedores de transporte | HU-47 |
| PUT | `/api/v1/transportes/:id` | Actualizar o inactivar un transporte | HU-48 |
| DELETE | `/api/v1/transportes/:id` | (inactivación lógica) | HU-48 |
| POST | `/api/v1/paquetes/:id/transportes` | Programar el transporte de un paquete | HU-49 |
| GET | `/api/v1/paquetes/:id/transportes` | Listar o consultar transportes | HU-49 |

*4.9 Reservas*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/reservas` | Reservar un paquete con su transporte | HU-50 |
| GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | Listar o consultar disponibilidad | HU-50 |
| GET | `/api/v1/reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente` | Supervisar las reservas en un panel | HU-51 |
| GET | `/api/v1/reservas/:id` | Consultar detalle (reservas) | HU-51 |
| POST | `/api/v1/reservas/:id/voucher/envio` | Registrar (envio) | HU-51 |
| PATCH | `/api/v1/reservas/:id/confirmacion` | Confirmar, modificar o cancelar una reserva | HU-52 |
| PUT | `/api/v1/reservas/:id` | Actualizar (reservas) | HU-52 |
| PATCH | `/api/v1/reservas/:id/cancelacion` | Actualizar cancelacion | HU-52, HU-54 |
| GET | `/api/v1/clientes/me/reservas` | Consultar mis reservas y generar el informe de viaje | HU-53 |
| GET | `/api/v1/reservas/:id/informe.pdf` | Listar o consultar informe.pdf | HU-53 |

*4.10 Confirmaciones y notificaciones automáticas*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/v1/notificaciones/configuracion` | Configurar las notificaciones automáticas | HU-55 |
| PUT | `/api/v1/notificaciones/configuracion` | Actualizar (configuracion) | HU-55 |
| PUT | `/api/v1/plantillas-notificacion/:tipo` | Actualizar (plantillas notificacion) | HU-55 |
| (servicio | `interno` | de notificaciones disparado por PATCH /api/v1/reservas/:id/confirmacion) | HU-56 |
| (tarea | `programada` | cada 15 minutos y servicio interno de notificaciones) | HU-57 |
| GET | `/api/v1/envios-notificacion?estado&tipo` | Consultar el registro de envíos y reenviar | HU-58 |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | Registrar (reenvio) | HU-58 |

*4.11 Ventas y pagos*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/ventas` | Registrar una venta asociada a una reserva | HU-59 |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | Listar o consultar comprobante.pdf | HU-59 |
| POST | `/api/v1/ventas/:id/pagos` | Registrar pagos y abonos | HU-60 |
| GET | `/api/v1/ventas?desde&hasta&estado&metodo&formato` | Consultar el historial de ventas | HU-61 |
| PATCH | `/api/v1/ventas/:id/anulacion` | Anular una venta | HU-62 |

*4.12 Relación con clientes (CRM)*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/clientes/:id/interacciones` | Registrar una interacción con un cliente | HU-63 |
| GET | `/api/v1/categorias-interes` | Clasificar a los clientes por intereses | HU-64 |
| POST | `/api/v1/categorias-interes` | Registrar (categorias interes) | HU-64 |
| PUT | `/api/v1/clientes/:id/categorias` | Actualizar (categorias) | HU-64 |
| GET | `/api/v1/clientes?categoria` | Listar o consultar clientes | HU-64 |
| GET | `/api/v1/clientes/:id/historial` | Consultar el historial completo de un cliente | HU-65 |
| POST | `/api/v1/clientes` | Registrar y actualizar la ficha del cliente | HU-66 |
| GET | `/api/v1/clientes?q` | Listar o consultar clientes | HU-66 |
| PUT | `/api/v1/clientes/:id` | Actualizar (clientes) | HU-66 |
| PUT | `/api/v1/clientes/me` | Actualizar (me) | HU-66 |
| POST | `/api/v1/pqr` | Radicar una PQR | HU-67 |
| GET | `/api/v1/clientes/me/pqr` | Listar o consultar pqr | HU-67 |
| GET | `/api/v1/pqr?estado` | Responder una PQR | HU-68 |
| PATCH | `/api/v1/pqr/:id/respuesta` | Actualizar respuesta | HU-68 |
| PATCH | `/api/v1/pqr/:id/cierre` | Actualizar cierre | HU-68 |

*4.13 Medición del desempeño*

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/encuestas` | Recopilar la retroalimentación de los viajes | HU-69 |
| GET | `/api/v1/encuestas/pendientes` | Listar o consultar pendientes | HU-69 |
| GET | `/api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor` | Analizar la retroalimentación | HU-70 |
| PATCH | `/api/v1/encuestas/:id/categoria` | Actualizar categoria | HU-70 |
| POST | `/api/v1/desempeno/informes` | Generar informes personalizados | HU-71 |
| GET | `/api/v1/desempeno/informes/:id?formato` | Consultar detalle (informes) | HU-71 |
| POST | `/api/v1/desempeno/informes/:id/envio` | Registrar (envio) | HU-71 |
| GET | `/api/v1/reportes/reservas?periodo&desde&hasta&formato` | Generar reportes de reservas e ingresos | HU-72 |
| GET | `/api/v1/reportes/proveedores?desde&hasta&formato` | Listar o consultar proveedores | HU-72 |
| GET | `/api/v1/indicadores?periodo` | Consultar el tablero de indicadores | HU-73 |

**B.2 Mapa de pantallas.**

| Característica | Pantalla / componente | HU |
|---|---|---|
| ROL | Configuración › Roles › Nuevo rol | HU-01 |
| ROL | Configuración › Roles › Editar | HU-02 |
| ROL | Configuración › Roles (listado) | HU-03 |
| ROL | Configuración › Roles (interruptor de estado) | HU-04 |
| ROL | Configuración › Roles › Detalle | HU-05 |
| ROL | Configuración › Roles › Detalle › Asignar módulos | HU-06 |
| ROL | Configuración › Roles › Detalle › Módulos | HU-07 |
| ROL | Configuración › Roles › Detalle › Módulos (acción Retirar) | HU-08 |
| USR | Configuración › Usuarios › Nuevo usuario | HU-09 |
| USR | Configuración › Usuarios (listado) | HU-10 |
| USR | Configuración › Usuarios (buscador) | HU-11 |
| USR | Configuración › Usuarios › Editar | HU-12 |
| USR | Configuración › Usuarios › Detalle | HU-13 |
| USR | Configuración › Usuarios (acción Cambiar estado) | HU-14 |
| USR | Configuración › Usuarios › Reporte | HU-15 |
| ACC | Inicio de sesión | HU-16 |
| ACC | Menú de usuario › Cerrar sesión | HU-17 |
| ACC | Recuperar contraseña | HU-18 |
| ACC | Restablecer contraseña | HU-19 |
| ACC | Registro de cliente | HU-20 |
| PAQ | Paquetes › Nuevo paquete | HU-21 |
| PAQ | Paquetes (listado) | HU-22 |
| PAQ | Paquetes (buscador) | HU-23 |
| PAQ | Paquetes › Editar | HU-24 |
| PAQ | Paquetes › Detalle | HU-25 |
| PAQ | Paquetes (selector de estado) | HU-26 |
| PAQ | Paquetes › Editar › Servicios incluidos | HU-27 |
| PAQ | Catálogo (público); Catálogo › Detalle del paquete | HU-28 |
| ITI | Itinerarios › Nuevo itinerario | HU-29 |
| ITI | Itinerarios (listado) | HU-30 |
| ITI | Itinerarios (buscador) | HU-31 |
| ITI | Itinerarios › Editar | HU-32 |
| ITI | Itinerarios › Detalle; Catálogo › Detalle del paquete (itinerario) | HU-33 |
| ITI | Itinerarios (selector de estado) | HU-34 |
| ITI | Itinerarios › Detalle › Programación por días | HU-35 |
| PRO | Proveedores › Nuevo proveedor | HU-36 |
| PRO | Proveedores (listado); Proveedores › Detalle | HU-37 |
| PRO | Proveedores › Editar | HU-38 |
| PRO | Proveedores (acción Cambiar estado) | HU-39 |
| PRO | Proveedores › Detalle › Servicios | HU-40 |
| CON | Contratos › Nuevo contrato | HU-41 |
| CON | Contratos (listado); Contratos › Detalle | HU-42 |
| CON | Contratos › Detalle › Editar / Registrar otrosí | HU-43 |
| CON | Tablero › Alertas de contratos | HU-44 |
| TRA | Transporte › Registrar transporte | HU-45 |
| TRA | Transporte (listado); Transporte › Detalle | HU-46 |
| TRA | Transporte › Validación de contratos | HU-47 |
| TRA | Transporte › Editar | HU-48 |
| TRA | Paquetes › Detalle › Transporte programado | HU-49 |
| RES | Portal del cliente › Reservar (asistente de 4 pasos) | HU-50 |
| RES | Reservas › Panel; Reservas › Detalle | HU-51 |
| RES | Reservas › Detalle (Confirmar, Editar, Reasignar, Cancelar) | HU-52 |
| RES | Portal del cliente › Mis reservas; Mis reservas › Detalle | HU-53 |
| RES | Portal del cliente › Mis reservas › Cancelar | HU-54 |
| NOT | Configuración › Notificaciones | HU-55 |
| NOT | (correo) Plantilla de confirmación | HU-56 |
| NOT | (correo) Plantillas de recordatorio, cambio y cancelación | HU-57 |
| NOT | Configuración › Notificaciones › Registro de envíos | HU-58 |
| VEN | Ventas › Nueva venta; Reservas › Detalle (Registrar venta) | HU-59 |
| VEN | Ventas › Detalle › Registrar pago | HU-60 |
| VEN | Ventas (historial) | HU-61 |
| VEN | Ventas › Detalle (Anular) | HU-62 |
| CRM | Clientes › Detalle › Nueva interacción | HU-63 |
| CRM | Clientes (filtro por categoría); Clientes › Detalle › Categorías | HU-64 |
| CRM | Clientes › Historial | HU-65 |
| CRM | Clientes (listado y nuevo); Portal del cliente › Mi perfil | HU-66 |
| CRM | Portal del cliente › PQR | HU-67 |
| CRM | Clientes › PQR (bandeja) | HU-68 |
| DES | Portal del cliente › Encuesta de satisfacción | HU-69 |
| DES | Desempeño › Retroalimentación | HU-70 |
| DES | Desempeño › Informes personalizados | HU-71 |
| DES | Desempeño › Reportes | HU-72 |
| DES | Tablero (inicio del Administrador) | HU-73 |

## Apéndice C: Lista TBD

| ID | Sección | Qué falta | Quién debe decidir | Fecha límite |
|---|---|---|---|---|
| TBD-01 | 1.1 | Nombre comercial de la agencia y del aplicativo («Tours …» y «Por definir» en la ficha) | Cliente | Antes de la entrega final |
| TBD-02 | 3.3 | Servicio de correo transaccional y remitente de las notificaciones | Instructor | Sprint del módulo ACC |
| TBD-03 | 4.11 | Pasarela de pagos con tarjeta (proveedor, comisiones) o uso de datáfono | Gerencia de la agencia | Antes de producción |
| TBD-04 | 4.9, 4.11 | Porcentaje mínimo de abono, política de cancelación (plazos y penalidades) y reembolsos | Gerencia de la agencia | Sprint del módulo RES |
| TBD-05 | 4.5 | Catálogo inicial de tipos de itinerario y de actividades | Gerencia de la agencia | Sprint del módulo ITI |
| TBD-06 | 5.1, 5.4 | Confirmar metas de rendimiento y disponibilidad (valores de referencia) | Cliente y Product Owner | Antes de las pruebas de aceptación |
| TBD-07 | 4.13 | Exportación de informes a PowerPoint pedida en la matriz (HU_69): confirmar si basta PDF y Excel | Product Owner | Sprint del módulo DES |

## Apéndice D: Matriz de trazabilidad HU → RF → spec

| HU | Historia | Prioridad | RF | Spec | Excel |
|---|---|---|---|---|---|
| HU-01 | Crear un rol | Alta | RF-ROL-01, RF-ROL-02, RF-ROL-03 | `001-roles-permisos` | HU_01 |
| HU-02 | Editar un rol | Alta | RF-ROL-04, RF-ROL-05 | `001-roles-permisos` | HU_02 |
| HU-03 | Listar y filtrar roles | Media | RF-ROL-06, RF-ROL-07 | `001-roles-permisos` | HU_03 |
| HU-04 | Cambiar el estado de un rol | Alta | RF-ROL-08, RF-ROL-09 | `001-roles-permisos` | HU_04 |
| HU-05 | Ver el detalle de un rol | Media | RF-ROL-10, RF-ROL-11 | `001-roles-permisos` | HU_05 |
| HU-06 | Asignar módulos a un rol | Alta | RF-ROL-12, RF-ROL-13, RF-ROL-14 | `001-roles-permisos` | HU_06, HU_11 |
| HU-07 | Ver los módulos asociados a un rol | Media | RF-ROL-15, RF-ROL-16 | `001-roles-permisos` | HU_07 |
| HU-08 | Retirar un módulo de un rol | Media | RF-ROL-17, RF-ROL-18 | `001-roles-permisos` | HU_08 |
| HU-09 | Crear usuarios | Alta | RF-USR-01, RF-USR-02, RF-USR-03 | `002-gestion-usuarios` | HU_09 |
| HU-10 | Listar usuarios | Alta | RF-USR-04, RF-USR-05 | `002-gestion-usuarios` | HU_10 |
| HU-11 | Buscar usuarios | Media | RF-USR-06, RF-USR-07 | `002-gestion-usuarios` | HU_12 |
| HU-12 | Editar un usuario | Media | RF-USR-08, RF-USR-09 | `002-gestion-usuarios` | HU_13 |
| HU-13 | Ver el detalle de un usuario | Media | RF-USR-10, RF-USR-11 | `002-gestion-usuarios` | HU_14 |
| HU-14 | Cambiar el estado de un usuario | Alta | RF-USR-12, RF-USR-13, RF-USR-14 | `002-gestion-usuarios` | HU_15 |
| HU-15 | Generar el reporte de usuarios | Baja | RF-USR-15 | `002-gestion-usuarios` | Inferida (ficha) |
| HU-16 | Iniciar sesión | Alta | RF-ACC-01, RF-ACC-02, RF-ACC-03, RF-ACC-04 | `003-gestion-acceso` | HU_16, HU_20 |
| HU-17 | Cerrar sesión | Alta | RF-ACC-05 | `003-gestion-acceso` | HU_17, HU_21 |
| HU-18 | Solicitar la recuperación de contraseña | Alta | RF-ACC-06, RF-ACC-07, RF-ACC-08 | `003-gestion-acceso` | HU_18, HU_22 |
| HU-19 | Restablecer la contraseña | Alta | RF-ACC-09, RF-ACC-10, RF-ACC-11 | `003-gestion-acceso` | HU_19, HU_23 |
| HU-20 | Registrarme como cliente | Alta | RF-ACC-12, RF-ACC-13, RF-ACC-14 | `003-gestion-acceso` | Inferida (ficha) |
| HU-21 | Crear un paquete turístico | Alta | RF-PAQ-01, RF-PAQ-02, RF-PAQ-03 | `004-paquetes-turisticos` | HU_24 |
| HU-22 | Listar paquetes turísticos | Alta | RF-PAQ-04, RF-PAQ-05 | `004-paquetes-turisticos` | HU_25 |
| HU-23 | Buscar paquetes turísticos | Media | RF-PAQ-06, RF-PAQ-07 | `004-paquetes-turisticos` | HU_26 |
| HU-24 | Editar un paquete turístico | Alta | RF-PAQ-08, RF-PAQ-09, RF-PAQ-10, RF-PAQ-11 | `004-paquetes-turisticos` | HU_27 |
| HU-25 | Ver el detalle de un paquete | Media | RF-PAQ-12 | `004-paquetes-turisticos` | HU_28 |
| HU-26 | Cambiar el estado de un paquete | Alta | RF-PAQ-13, RF-PAQ-14, RF-PAQ-15, RF-PAQ-16 | `004-paquetes-turisticos` | HU_29 |
| HU-27 | Asociar servicios de proveedores al paquete | Alta | RF-PAQ-17, RF-PAQ-18, RF-PAQ-19 | `004-paquetes-turisticos` | Inferida (ficha) |
| HU-28 | Consultar el catálogo de paquetes | Alta | RF-PAQ-20, RF-PAQ-21, RF-PAQ-22, RF-PAQ-23 | `004-paquetes-turisticos` | Inferida (ficha) |
| HU-29 | Crear un itinerario | Alta | RF-ITI-01, RF-ITI-02, RF-ITI-03 | `005-itinerarios` | HU_30 |
| HU-30 | Listar itinerarios | Media | RF-ITI-04 | `005-itinerarios` | HU_31 |
| HU-31 | Buscar itinerarios | Media | RF-ITI-05 | `005-itinerarios` | HU_32 |
| HU-32 | Editar un itinerario | Media | RF-ITI-06, RF-ITI-07 | `005-itinerarios` | HU_33 |
| HU-33 | Ver el detalle de un itinerario | Media | RF-ITI-08, RF-ITI-09 | `005-itinerarios` | HU_34 |
| HU-34 | Cambiar el estado de un itinerario | Media | RF-ITI-10, RF-ITI-11 | `005-itinerarios` | HU_35 |
| HU-35 | Programar las actividades día a día | Alta | RF-ITI-12, RF-ITI-13 | `005-itinerarios` | Inferida (ficha) |
| HU-36 | Registrar un proveedor | Alta | RF-PRO-01, RF-PRO-02, RF-PRO-03 | `006-proveedores` | HU_39 |
| HU-37 | Consultar proveedores | Alta | RF-PRO-04, RF-PRO-05, RF-PRO-06 | `006-proveedores` | HU_40 |
| HU-38 | Actualizar un proveedor | Media | RF-PRO-07, RF-PRO-08 | `006-proveedores` | HU_41 |
| HU-39 | Cambiar el estado de un proveedor | Media | RF-PRO-09, RF-PRO-10 | `006-proveedores` | Inferida (ficha) |
| HU-40 | Registrar los servicios de un proveedor | Media | RF-PRO-11, RF-PRO-12 | `006-proveedores` | Inferida (ficha) |
| HU-41 | Registrar un contrato con un proveedor | Alta | RF-CON-01, RF-CON-02, RF-CON-03 | `007-contratos` | HU_42 |
| HU-42 | Consultar contratos | Media | RF-CON-04, RF-CON-05 | `007-contratos` | HU_43 |
| HU-43 | Actualizar un contrato o registrar un otrosí | Media | RF-CON-06, RF-CON-07, RF-CON-08 | `007-contratos` | HU_44 |
| HU-44 | Recibir alertas de vencimiento de contratos | Baja | RF-CON-09 | `007-contratos` | Inferida (ficha) |
| HU-45 | Registrar un transporte | Alta | RF-TRA-01, RF-TRA-02, RF-TRA-03 | `008-transporte` | HU_36 |
| HU-46 | Consultar transportes | Alta | RF-TRA-04, RF-TRA-05 | `008-transporte` | HU_37 |
| HU-47 | Validar el contrato de los proveedores de transporte | Alta | RF-TRA-06, RF-TRA-07 | `008-transporte` | HU_38 |
| HU-48 | Actualizar o inactivar un transporte | Media | RF-TRA-08, RF-TRA-09 | `008-transporte` | Inferida (ficha) |
| HU-49 | Programar el transporte de un paquete | Alta | RF-TRA-10, RF-TRA-11 | `008-transporte` | Inferida (ficha) |
| HU-50 | Reservar un paquete con su transporte | Alta | RF-RES-01, RF-RES-02, RF-RES-03, RF-RES-04, RF-RES-05 | `009-reservas` | HU_46 |
| HU-51 | Supervisar las reservas en un panel | Alta | RF-RES-06, RF-RES-07, RF-RES-08 | `009-reservas` | HU_45 |
| HU-52 | Confirmar, modificar o cancelar una reserva | Alta | RF-RES-09, RF-RES-10, RF-RES-11, RF-RES-12 | `009-reservas` | HU_45 |
| HU-53 | Consultar mis reservas y generar el informe de viaje | Media | RF-RES-13, RF-RES-14, RF-RES-15 | `009-reservas` | HU_47 |
| HU-54 | Cancelar mi reserva | Media | RF-RES-16, RF-RES-17 | `009-reservas` | Inferida (ficha) |
| HU-55 | Configurar las notificaciones automáticas | Media | RF-NOT-01, RF-NOT-02 | `010-notificaciones` | SIN-CODIGO-F156 |
| HU-56 | Enviar la confirmación de reserva | Alta | RF-NOT-03, RF-NOT-04 | `010-notificaciones` | SIN-CODIGO-F156 |
| HU-57 | Enviar recordatorios y avisos de cambios | Media | RF-NOT-05, RF-NOT-06 | `010-notificaciones` | SIN-CODIGO-F156 |
| HU-58 | Consultar el registro de envíos y reenviar | Media | RF-NOT-07, RF-NOT-08 | `010-notificaciones` | SIN-CODIGO-F156 |
| HU-59 | Registrar una venta asociada a una reserva | Alta | RF-VEN-01, RF-VEN-02, RF-VEN-03 | `011-ventas-pagos` | HU_48 |
| HU-60 | Registrar pagos y abonos | Alta | RF-VEN-04, RF-VEN-05, RF-VEN-06 | `011-ventas-pagos` | HU_49 |
| HU-61 | Consultar el historial de ventas | Media | RF-VEN-07, RF-VEN-08 | `011-ventas-pagos` | HU_50 |
| HU-62 | Anular una venta | Media | RF-VEN-09, RF-VEN-10 | `011-ventas-pagos` | Inferida (ficha) |
| HU-63 | Registrar una interacción con un cliente | Media | RF-CRM-01 | `012-crm-clientes` | HU_51 |
| HU-64 | Clasificar a los clientes por intereses | Media | RF-CRM-02, RF-CRM-03 | `012-crm-clientes` | HU_52 |
| HU-65 | Consultar el historial completo de un cliente | Media | RF-CRM-04 | `012-crm-clientes` | HU_53 |
| HU-66 | Registrar y actualizar la ficha del cliente | Alta | RF-CRM-05, RF-CRM-06, RF-CRM-07, RF-CRM-08 | `012-crm-clientes` | Inferida (ficha) |
| HU-67 | Radicar una PQR | Media | RF-CRM-09, RF-CRM-10 | `012-crm-clientes` | Inferida (ficha) |
| HU-68 | Responder una PQR | Media | RF-CRM-11, RF-CRM-12 | `012-crm-clientes` | Inferida (ficha) |
| HU-69 | Recopilar la retroalimentación de los viajes | Media | RF-DES-01, RF-DES-02, RF-DES-03 | `013-desempeno` | HU_67 |
| HU-70 | Analizar la retroalimentación | Baja | RF-DES-04, RF-DES-05, RF-DES-06 | `013-desempeno` | HU_68 |
| HU-71 | Generar informes personalizados | Media | RF-DES-07, RF-DES-08, RF-DES-09 | `013-desempeno` | HU_69 |
| HU-72 | Generar reportes de reservas e ingresos | Media | RF-DES-10, RF-DES-11, RF-DES-12 | `013-desempeno` | HU_45 |
| HU-73 | Consultar el tablero de indicadores | Media | RF-DES-13, RF-DES-14 | `013-desempeno` | Inferida (ficha) |

## Apéndice E: Equivalencias v1.0 → v2.0

| HU v1.0 | Título v1.0 | HU v2.0 |
|---|---|---|
| HU-01 | Crear y proteger roles del sistema | HU-01, HU-04 |
| HU-02 | Inactivar un rol sin romper el acceso de otros | HU-04 |
| HU-03 | Registrar un nuevo usuario | HU-09 |
| HU-04 | Iniciar y cerrar sesión de forma segura | HU-16, HU-17 |
| HU-05 | Recuperar contraseña olvidada | HU-18, HU-19 |
| HU-06 | Armar un paquete turístico personalizado | HU-21, HU-27 |
| HU-07 | Planificar el itinerario de un paquete | HU-29, HU-35 |
| HU-08 | Registrar y consultar proveedores | HU-36, HU-37 |
| HU-09 | Formalizar contratos con proveedores | HU-41 |
| HU-10 | Reservar un paquete turístico | HU-50 |
| HU-11 | Supervisar todas las reservas | HU-51, HU-52 |
| HU-12 | Consultar y descargar mis reservas | HU-53 |
| HU-13 | Registrar interacciones con el cliente | HU-63 |
| HU-14 | Cobrar una reserva confirmada | HU-59, HU-60 |
| HU-15 | Asignar transporte a un paquete | HU-45, HU-49 |
| HU-16 | Analizar el desempeño de los paquetes | HU-69, HU-70, HU-71 |

