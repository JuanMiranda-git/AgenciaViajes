# Historias de Usuario — Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta))

> **Versión 2.0 — 2026-11-21.** Reemplaza la v1.0 (archivada en `v1.0/`). Cubre el total del proyecto: todas las historias de la matriz Excel (`2 Matriz Historias de Usuario/Matriz Historias de Usuario Proyecto Agencia de Turismo.xlsx`), depuradas y redactadas con criterios Given-When-Then, más las historias inferidas de la ficha del proyecto para los procesos que la matriz no cubría. Cada historia referencia los requerimientos funcionales (`RF-`) de `SRS-Agencia_Viajes-v2.0.md` y la spec de GitHub spec-kit (`specs/NNN-modulo/spec.md`) donde se implementa.

## Resumen

**73 historias** (57 de la matriz Excel, 16 inferidas de la ficha) · **208 puntos** de estimación relativa · **13 módulos** (una spec por módulo).

| # | Épica / módulo | Spec | HU | Alta | Media | Baja | Puntos |
|---|---|---|---|---|---|---|---|
| 1 | Roles y permisos | `001-roles-permisos` | HU-01 – HU-08 (8) | 4 | 4 | 0 | 16 |
| 2 | Gestión de usuarios | `002-gestion-usuarios` | HU-09 – HU-15 (7) | 3 | 3 | 1 | 14 |
| 3 | Gestión de acceso | `003-gestion-acceso` | HU-16 – HU-20 (5) | 5 | 0 | 0 | 11 |
| 4 | Paquetes turísticos | `004-paquetes-turisticos` | HU-21 – HU-28 (8) | 6 | 2 | 0 | 24 |
| 5 | Itinerarios | `005-itinerarios` | HU-29 – HU-35 (7) | 2 | 5 | 0 | 20 |
| 6 | Proveedores | `006-proveedores` | HU-36 – HU-40 (5) | 2 | 3 | 0 | 12 |
| 7 | Contratos con proveedores | `007-contratos` | HU-41 – HU-44 (4) | 1 | 2 | 1 | 10 |
| 8 | Transporte | `008-transporte` | HU-45 – HU-49 (5) | 4 | 1 | 0 | 13 |
| 9 | Reservas | `009-reservas` | HU-50 – HU-54 (5) | 3 | 2 | 0 | 26 |
| 10 | Confirmaciones y notificaciones automáticas | `010-notificaciones` | HU-55 – HU-58 (4) | 1 | 3 | 0 | 13 |
| 11 | Ventas y pagos | `011-ventas-pagos` | HU-59 – HU-62 (4) | 2 | 2 | 0 | 11 |
| 12 | Relación con clientes (CRM) | `012-crm-clientes` | HU-63 – HU-68 (6) | 1 | 5 | 0 | 17 |
| 13 | Medición del desempeño | `013-desempeno` | HU-69 – HU-73 (5) | 0 | 4 | 1 | 21 |

## Convenciones

- **HU-NN**: identificador estable de la historia en la v2.0. La columna *Excel* indica el código original de la matriz (`HU_xx`, `HU-UM-001`, etc.) y cuántos criterios (CA) traía; *Inferida* significa que la historia no estaba en la matriz y se dedujo de la ficha del proyecto.
- **Origen**: *Matriz Excel* (redactada de nuevo a partir de sus criterios), *Excel + completada* (se agregaron criterios o caminos de error que faltaban) o *Inferida* (nueva).
- **Prioridad** Alta / Media / Baja = P1 / P2 / P3 en las specs. **Estimación** en puntos de historia (Fibonacci 1-2-3-5-8), relativa dentro del proyecto.
- **Criterios de aceptación** en formato Dado / cuando / entonces; cada criterio es una prueba. Toda historia incluye al menos un camino de error.
- **API** y **Interfaz** son la ruta REST y la pantalla sugeridas para implementar la historia (insumo para `/speckit.plan`); el contrato definitivo lo fija el plan de cada spec.

### Definición de Terminado (común a todas las historias)

- Los escenarios de aceptación de la HU pasan como pruebas (colección Postman/Newman o pruebas automatizadas de API) y en la pantalla correspondiente.
- El endpoint valida la entrada en el servidor y responde con el sobre JSON `{ ok, data, meta, error }` y el código HTTP correcto (200/201/204/400/401/403/404/409/422).
- La pantalla valida en línea, muestra mensajes de error junto al campo, funciona de 360 a 1920 px y es operable con teclado.
- Las reglas de negocio (RN) asociadas se aplican en la capa de servicios del backend, no solo en el frontend.
- El commit/PR referencia la HU y los FR/RF que implementa (p. ej. `feat(roles): crear rol [HU-01][RF-ROL-01]`).
- Ningún secreto queda en el repositorio; los datos personales se tratan según Ley 1581 de 2012.

## Épica 1: Roles y permisos

> Proceso: Configuración · Spec: `specs/001-roles-permisos/spec.md` · SRS §4.1 · Actores: Administrador

Define los roles del sistema y los módulos a los que cada rol tiene acceso. Es la base del control de acceso de todas las demás características.

### HU-01 — Crear un rol

**Como** Administrador  
**quiero** crear un rol con nombre, descripción y estado  
**para** dar acceso a los diferentes módulos de la aplicación según el tipo de usuario

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada | HU_01 (3 CA) | RF-ROL-01, RF-ROL-02, RF-ROL-03 |

**Criterios de aceptación**

1. **Dado** que ingreso el nombre «Asesor de ventas» (único), una descripción y el estado activo, **cuando** confirmo en el diálogo «¿Desea crear el rol?», **entonces** el sistema crea el rol y lo muestra en el listado.
2. **Dado** que ya existe el rol «Asesor de ventas», **cuando** intento crear otro con el nombre «asesor de ventas», **entonces** el sistema rechaza el registro con «Ya existe un rol con ese nombre» (409).
3. **Dado** que dejo vacío el nombre o supero 80 caracteres, **cuando** intento guardar, **entonces** el sistema muestra el error junto al campo y no envía el formulario.
4. **Dado** que cancelo el diálogo de confirmación, **cuando** se cierra, **entonces** el rol no se crea y el formulario conserva los datos.

- **Datos:** nombre (3–80, único); descripcion (≤250); estado (activo | inactivo)
- **Interfaz:** Configuración › Roles › Nuevo rol
- **API:** `POST /api/v1/roles`

### HU-02 — Editar un rol

**Como** Administrador  
**quiero** editar el nombre, la descripción y el estado de un rol  
**para** cambiar el acceso que tiene a los distintos módulos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_02 (3 CA) | RF-ROL-04, RF-ROL-05 |

**Criterios de aceptación**

1. **Dado** un rol existente, **cuando** cambio su descripción y confirmo en el diálogo, **entonces** el sistema guarda los cambios y muestra «Rol actualizado».
2. **Dado** que cambio el nombre por uno ya registrado, **cuando** confirmo, **entonces** el sistema rechaza el cambio (409) y conserva el nombre anterior.
3. **Dado** el rol base Administrador, **cuando** intento renombrarlo, **entonces** el sistema lo impide con «Los roles base no se pueden renombrar».

- **Interfaz:** Configuración › Roles › Editar
- **API:** `PUT /api/v1/roles/:id`

### HU-03 — Listar y filtrar roles

**Como** Administrador  
**quiero** ver la lista de roles registrados  
**para** conocer los roles del sistema y su uso

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_03 (3 CA) | RF-ROL-06, RF-ROL-07 |

**Criterios de aceptación**

1. **Dado** que tengo permiso sobre Roles, **cuando** abro Configuración › Roles, **entonces** veo una tabla paginada con nombre, descripción, número de usuarios asignados, estado y acciones.
2. **Dado** el listado, **cuando** escribo «ases» en el filtro, **entonces** solo veo los roles cuyo nombre contiene ese texto; si no hay coincidencias veo «No se encontraron roles».
3. **Dado** un usuario sin permiso sobre Roles, **cuando** intenta abrir el listado, **entonces** el sistema responde 403.

- **Interfaz:** Configuración › Roles (listado)
- **API:** `GET /api/v1/roles?page&limit&q&estado`

### HU-04 — Cambiar el estado de un rol

**Como** Administrador  
**quiero** activar o inactivar un rol  
**para** retirar un rol que ya no se necesita sin perder su historial

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Excel + completada | HU_04 (3 CA) | RF-ROL-08, RF-ROL-09 |

**Criterios de aceptación**

1. **Dado** un rol sin usuarios activos, **cuando** lo inactivo y confirmo, **entonces** su estado cambia a inactivo y deja de ofrecerse al crear usuarios.
2. **Dado** un rol con usuarios activos, **cuando** intento inactivarlo, **entonces** el sistema rechaza el cambio con «El rol tiene N usuarios activos» (409).
3. **Dado** que no confirmo el cambio en el diálogo, **cuando** lo cierro, **entonces** el estado no cambia.

- **Interfaz:** Configuración › Roles (interruptor de estado)
- **API:** `PATCH /api/v1/roles/:id/estado`

### HU-05 — Ver el detalle de un rol

**Como** Administrador  
**quiero** ver toda la información de un rol  
**para** consultar sus permisos y usuarios antes de modificarlo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_05 (3 CA) | RF-ROL-10, RF-ROL-11 |

**Criterios de aceptación**

1. **Dado** un rol, **cuando** abro su detalle, **entonces** veo nombre, descripción, fecha de creación, módulos con sus permisos y usuarios asignados.
2. **Dado** que el detalle no se puede cargar (id inexistente o error del servidor), **cuando** lo abro, **entonces** el sistema muestra «No fue posible cargar el rol» con la causa (404 o 500) y un botón Volver.

- **Interfaz:** Configuración › Roles › Detalle
- **API:** `GET /api/v1/roles/:id`

### HU-06 — Asignar módulos a un rol

**Como** Administrador  
**quiero** asignar módulos a un rol con sus permisos (ver, crear, editar, cambiar estado)  
**para** definir a qué partes del sistema accede cada rol

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_06 y HU_11 son la misma historia) | HU_06 (3 CA), HU_11 (3 CA) | RF-ROL-12, RF-ROL-13, RF-ROL-14 |

**Criterios de aceptación**

1. **Dado** el rol «Asesor de ventas», **cuando** le asigno el módulo Reservas con permisos ver y crear, **entonces** el sistema crea el permiso activo y lo muestra en la lista de módulos del rol.
2. **Dado** que el módulo Reservas ya está asignado a ese rol, **cuando** intento asignarlo de nuevo, **entonces** el sistema actualiza sus permisos en lugar de duplicarlo.
3. **Dado** un módulo asignado, **cuando** un usuario con ese rol inicia sesión, **entonces** el menú le muestra el módulo y la API le permite solo las acciones concedidas.

- **Interfaz:** Configuración › Roles › Detalle › Asignar módulos
- **API:** `POST /api/v1/roles/:id/modulos`

### HU-07 — Ver los módulos asociados a un rol

**Como** Administrador  
**quiero** ver la lista de módulos asociados a un rol  
**para** revisar los accesos que tiene asignados

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_07 (3 CA) | RF-ROL-15, RF-ROL-16 |

**Criterios de aceptación**

1. **Dado** un rol, **cuando** abro la pestaña Módulos, **entonces** veo cada módulo con sus permisos y estado.
2. **Dado** la vista de módulos, **cuando** pulso Volver, **entonces** regreso al detalle del rol o al listado de roles sin perder los filtros.
3. **Dado** un usuario sin permiso sobre Roles, **cuando** intenta consultar los módulos de un rol, **entonces** el sistema responde 403.

- **Interfaz:** Configuración › Roles › Detalle › Módulos
- **API:** `GET /api/v1/roles/:id/modulos`

### HU-08 — Retirar un módulo de un rol

**Como** Administrador  
**quiero** retirar un módulo asociado a un rol  
**para** quitarle el acceso a ese módulo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Excel + completada | HU_08 (3 CA) | RF-ROL-17, RF-ROL-18 |

**Criterios de aceptación**

1. **Dado** un módulo asociado, **cuando** pulso Retirar y confirmo «¿Está seguro de retirar el módulo Reservas del rol Asesor?», **entonces** el sistema elimina la asociación y actualiza la lista.
2. **Dado** que es el único módulo del rol activo, **cuando** intento retirarlo, **entonces** el sistema lo impide con «El rol debe tener al menos un módulo» (409).
3. **Dado** el rol Administrador, **cuando** intento retirarle el módulo Roles o Usuarios, **entonces** el sistema lo impide.

- **Interfaz:** Configuración › Roles › Detalle › Módulos (acción Retirar)
- **API:** `DELETE /api/v1/roles/:id/modulos/:idModulo`

## Épica 2: Gestión de usuarios

> Proceso: Usuarios · Spec: `specs/002-gestion-usuarios/spec.md` · SRS §4.2 · Actores: Administrador

Administra las cuentas del personal de la agencia y de los clientes. El correo es el identificador de acceso y no se puede modificar.

### HU-09 — Crear usuarios

**Como** Administrador  
**quiero** crear usuarios con nombre, correo, contraseña y rol  
**para** darles acceso al sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada | HU_09 (3 CA) | RF-USR-01, RF-USR-02, RF-USR-03 |

**Criterios de aceptación**

1. **Dado** que ingreso nombre completo, correo único, contraseña válida y rol activo, **cuando** confirmo, **entonces** el sistema crea el usuario activo y muestra «Usuario creado».
2. **Dado** que el correo ya está registrado, **cuando** intento crear el usuario, **entonces** el sistema responde «El correo ya está registrado» (409).
3. **Dado** que falta un campo obligatorio, **cuando** intento guardar, **entonces** el sistema señala el campo y no crea el usuario (422).
4. **Dado** un usuario sin permiso sobre Usuarios, **cuando** intenta crear un usuario, **entonces** el sistema responde 403.

- **Datos:** nombre_completo (3–100); correo (formato válido, ≤100, único); contraseña (8–50, mayúscula, minúscula, número y carácter especial); id_rol (activo)
- **Interfaz:** Configuración › Usuarios › Nuevo usuario
- **API:** `POST /api/v1/usuarios`

### HU-10 — Listar usuarios

**Como** Administrador  
**quiero** ver la lista de usuarios con su información principal  
**para** administrar sus datos y realizar acciones sobre ellos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_10 (3 CA) | RF-USR-04, RF-USR-05 |

**Criterios de aceptación**

1. **Dado** que tengo permiso sobre Usuarios, **cuando** abro el listado, **entonces** veo nombre, correo, rol, estado y fecha de creación, paginados de 10 en 10.
2. **Dado** el listado, **cuando** filtro por estado «inactivo» y escribo parte de un correo, **entonces** solo veo los usuarios que cumplen ambos criterios.
3. **Dado** un usuario sin permiso, **cuando** intenta listar usuarios, **entonces** el sistema responde 403.

- **Interfaz:** Configuración › Usuarios (listado)
- **API:** `GET /api/v1/usuarios?page&limit&q&estado&rol`

### HU-11 — Buscar usuarios

**Como** Administrador  
**quiero** buscar un usuario por id, nombre o correo  
**para** consultar su información de acuerdo con la necesidad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Excel + completada | HU_12 (3 CA) | RF-USR-06, RF-USR-07 |

**Criterios de aceptación**

1. **Dado** que ingreso el id 25, **cuando** busco, **entonces** el sistema muestra nombre, correo y estado del usuario 25.
2. **Dado** que ingreso un texto que no coincide con ningún usuario, **cuando** busco, **entonces** el sistema muestra «No se encontraron resultados».

- **Interfaz:** Configuración › Usuarios (buscador)
- **API:** `GET /api/v1/usuarios?q`

### HU-12 — Editar un usuario

**Como** Administrador  
**quiero** editar el nombre y el rol de un usuario  
**para** mantener actualizada su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_13 (3 CA) | RF-USR-08, RF-USR-09 |

**Criterios de aceptación**

1. **Dado** un usuario, **cuando** cambio su nombre y su rol y confirmo, **entonces** el sistema guarda los cambios y los aplica en su siguiente inicio de sesión.
2. **Dado** el formulario de edición, **cuando** lo abro, **entonces** el correo aparece bloqueado y no se puede modificar; si la petición trae un correo distinto, el sistema responde 422.
3. **Dado** que selecciono un rol inactivo, **cuando** intento guardar, **entonces** el sistema lo rechaza (422).

- **Interfaz:** Configuración › Usuarios › Editar
- **API:** `PUT /api/v1/usuarios/:id`

### HU-13 — Ver el detalle de un usuario

**Como** Administrador  
**quiero** ver los datos específicos de un usuario  
**para** revisar su información y actividad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_14 (3 CA) | RF-USR-10, RF-USR-11 |

**Criterios de aceptación**

1. **Dado** un usuario, **cuando** abro su detalle, **entonces** veo nombre, correo, rol, estado, observación, fecha de creación y último acceso, sin la contraseña.
2. **Dado** que el usuario no existe o falla la carga, **cuando** abro el detalle, **entonces** el sistema muestra un mensaje claro con la causa.
3. **Dado** un usuario autenticado sin permiso sobre Usuarios, **cuando** intenta ver el detalle, **entonces** el sistema responde 403.

- **Interfaz:** Configuración › Usuarios › Detalle
- **API:** `GET /api/v1/usuarios/:id`

### HU-14 — Cambiar el estado de un usuario

**Como** Administrador  
**quiero** activar o inactivar un usuario registrando una observación  
**para** controlar quién puede ingresar al sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_15 (3 CA) | RF-USR-12, RF-USR-13, RF-USR-14 |

**Criterios de aceptación**

1. **Dado** un usuario activo, **cuando** lo inactivo escribiendo la observación «Retiro de la empresa», **entonces** el sistema cambia su estado, guarda la observación y muestra «Estado actualizado correctamente».
2. **Dado** que no escribo la observación, **cuando** intento confirmar, **entonces** el sistema la exige (422).
3. **Dado** que soy el único Administrador activo, **cuando** intento inactivarme, **entonces** el sistema lo impide.

- **Interfaz:** Configuración › Usuarios (acción Cambiar estado)
- **API:** `PATCH /api/v1/usuarios/:id/estado`

### HU-15 — Generar el reporte de usuarios

**Como** Administrador  
**quiero** generar un reporte de usuarios por rol y estado con su último acceso  
**para** revisar la actividad de las cuentas y depurar las que no se usan

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Inferida (ficha §Alcance — generación de reportes de los usuarios) | Inferida de la ficha del proyecto | RF-USR-15 |

**Criterios de aceptación**

1. **Dado** usuarios registrados, **cuando** genero el reporte filtrando por rol, **entonces** veo nombre, correo, rol, estado, fecha de creación y último acceso, con totales por estado.
2. **Dado** el reporte, **cuando** lo exporto, **entonces** descargo un archivo CSV o PDF con las mismas columnas.

- **Interfaz:** Configuración › Usuarios › Reporte
- **API:** `GET /api/v1/reportes/usuarios?rol&estado&formato`

## Épica 3: Gestión de acceso

> Proceso: Usuarios · Spec: `specs/003-gestion-acceso/spec.md` · SRS §4.3 · Actores: Administrador, Cliente, Visitante

Controla el ingreso de administradores y clientes con correo y contraseña, el registro de nuevos clientes y la recuperación de la contraseña por correo.

### HU-16 — Iniciar sesión

**Como** Administrador o Cliente  
**quiero** ingresar con mi correo y mi contraseña  
**para** acceder a las funciones que me corresponden

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_16 y HU_20 son la misma historia para dos roles) | HU_16 (3 CA), HU_20 (3 CA) | RF-ACC-01, RF-ACC-02, RF-ACC-03, RF-ACC-04 |

**Criterios de aceptación**

1. **Dado** que soy un usuario registrado y activo, **cuando** ingreso correo y contraseña correctos, **entonces** el sistema me autentica y me lleva al tablero (Administrador) o a Mis reservas (Cliente).
2. **Dado** un correo no registrado o una contraseña incorrecta, **cuando** confirmo, **entonces** el sistema responde «Correo o contraseña incorrectos» sin indicar cuál falló (401).
3. **Dado** que fallé 5 veces en 15 minutos, **cuando** intento de nuevo, **entonces** el sistema bloquea los intentos de ese correo por 15 minutos (429).
4. **Dado** un usuario inactivo o bloqueado, **cuando** ingresa credenciales correctas, **entonces** el sistema rechaza el acceso indicando que la cuenta no está activa.

- **Datos:** correo (formato válido, ≤100); contraseña (obligatoria)
- **Interfaz:** Inicio de sesión
- **API:** `POST /api/v1/auth/login`

### HU-17 — Cerrar sesión

**Como** Administrador o Cliente  
**quiero** cerrar mi sesión  
**para** que nadie más use mi cuenta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 1 pts | Matriz Excel (HU_17 y HU_21) | HU_17 (3 CA), HU_21 (3 CA) | RF-ACC-05 |

**Criterios de aceptación**

1. **Dado** que tengo una sesión activa, **cuando** selecciono Cerrar sesión, **entonces** el sistema invalida mi token, elimina la sesión del navegador y me envía a Iniciar sesión.
2. **Dado** que cerré sesión, **cuando** intento usar el token anterior, **entonces** la API responde 401.

- **Interfaz:** Menú de usuario › Cerrar sesión
- **API:** `POST /api/v1/auth/logout`

### HU-18 — Solicitar la recuperación de contraseña

**Como** Administrador o Cliente  
**quiero** solicitar un enlace para restablecer mi contraseña con mi correo  
**para** recuperar el acceso si la olvido

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_18 y HU_22) | HU_18 (3 CA), HU_22 (3 CA) | RF-ACC-06, RF-ACC-07, RF-ACC-08 |

**Criterios de aceptación**

1. **Dado** que ingreso mi correo registrado, **cuando** solicito la recuperación, **entonces** el sistema genera un enlace con código de un solo uso válido por 30 minutos y lo envía a mi correo.
2. **Dado** un correo no registrado, **cuando** solicito la recuperación, **entonces** el sistema muestra el mismo mensaje «Si el correo está registrado, recibirá un enlace» sin enviar nada.
3. **Dado** que solicito un nuevo enlace, **cuando** se genera, **entonces** el enlace anterior queda invalidado.

- **Interfaz:** Recuperar contraseña
- **API:** `POST /api/v1/auth/recuperar`

### HU-19 — Restablecer la contraseña

**Como** Administrador o Cliente  
**quiero** definir una nueva contraseña desde el enlace recibido  
**para** ingresar nuevamente al aplicativo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_19 y HU_23) | HU_19 (3 CA), HU_23 (3 CA) | RF-ACC-09, RF-ACC-10, RF-ACC-11 |

**Criterios de aceptación**

1. **Dado** un enlace vigente, **cuando** ingreso la nueva contraseña y su confirmación iguales y válidas, **entonces** el sistema la actualiza, invalida el enlace y muestra «Contraseña cambiada correctamente».
2. **Dado** que la confirmación no coincide, **cuando** intento guardar, **entonces** el sistema no restablece la contraseña y lo indica junto al campo.
3. **Dado** una contraseña sin carácter especial o de menos de 8 caracteres, **cuando** intento guardar, **entonces** el sistema muestra la política incumplida (422).
4. **Dado** un enlace vencido o usado, **cuando** lo abro, **entonces** el sistema informa que no es válido y ofrece pedir uno nuevo.

- **Interfaz:** Restablecer contraseña
- **API:** `POST /api/v1/auth/restablecer`

### HU-20 — Registrarme como cliente

**Como** Visitante  
**quiero** crear mi cuenta de cliente con mis datos y una contraseña  
**para** reservar paquetes directamente en la plataforma

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha §Objetivos 4 — los clientes reservan directamente en la plataforma) | Inferida de la ficha del proyecto | RF-ACC-12, RF-ACC-13, RF-ACC-14 |

**Criterios de aceptación**

1. **Dado** que diligencio nombre, tipo y número de documento, correo, celular, contraseña válida y acepto el tratamiento de datos, **cuando** confirmo, **entonces** el sistema crea mi usuario con rol Cliente y mi ficha de cliente, y me deja con la sesión iniciada.
2. **Dado** que el correo ya está registrado, **cuando** confirmo, **entonces** el sistema responde «Ya existe una cuenta con este correo» (409) y ofrece recuperar la contraseña.
3. **Dado** que no acepto la autorización de datos, **cuando** intento confirmar, **entonces** el sistema no crea la cuenta.

- **Datos:** nombre_completo; tipo_documento (CC, CE, PAS, TI); numero_documento (5–20); correo (único); celular (10 dígitos); contraseña y confirmación (política HU-19)
- **Interfaz:** Registro de cliente
- **API:** `POST /api/v1/auth/registro`

## Épica 4: Paquetes turísticos

> Proceso: Paquetes turísticos · Spec: `specs/004-paquetes-turisticos/spec.md` · SRS §4.4 · Actores: Administrador, Cliente, Visitante

Permite diseñar y personalizar paquetes turísticos con sus servicios (transporte, alojamiento, actividades, traslados), precio por persona, fechas y capacidad, y publicarlos en el catálogo que ven los clientes.

### HU-21 — Crear un paquete turístico

**Como** Administrador  
**quiero** crear un paquete con nombre, descripción, destino, servicios incluidos, precio, fechas y capacidad  
**para** adaptar la oferta a las necesidades de los clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Excel + completada | HU_24 (3 CA) | RF-PAQ-01, RF-PAQ-02, RF-PAQ-03 |

**Criterios de aceptación**

1. **Dado** que ingreso «Paquete Premium Caribe 7 días», descripción, destino Cartagena, servicios vuelo y hotel, precio base $ 2.999.000, fechas 01/12/2026 a 08/12/2026 y capacidad 50, **cuando** guardo, **entonces** el sistema crea el paquete en borrador, muestra «Paquete creado» y me lleva a su vista de edición.
2. **Dado** que ingreso un precio negativo o una fecha fin anterior a la de inicio, **cuando** guardo, **entonces** el sistema muestra el error junto al campo (422).
3. **Dado** que el nombre contiene etiquetas HTML o supera 100 caracteres, **cuando** guardo, **entonces** el sistema lo rechaza (422).
4. **Dado** que ya existe un paquete con ese nombre, **cuando** guardo, **entonces** el sistema responde 409.

- **Datos:** nombre (3–100, sin HTML, único); descripcion (10–500); destino_principal (≤80); tipo_destino (nacional | internacional); servicios (≥1 de: vuelo, hotel, actividad, traslado, seguro, alimentación); precio_base (> 0, 2 decimales); fecha_inicio/fecha_fin (AAAA-MM-DD, fin ≥ inicio, inicio ≥ hoy); capacidad_maxima (1–9999)
- **Interfaz:** Paquetes › Nuevo paquete
- **API:** `POST /api/v1/paquetes`

### HU-22 — Listar paquetes turísticos

**Como** Administrador  
**quiero** ver la lista de paquetes con su información principal  
**para** administrarlos y realizar acciones sobre ellos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_25 (3 CA) | RF-PAQ-04, RF-PAQ-05 |

**Criterios de aceptación**

1. **Dado** paquetes registrados, **cuando** abro Paquetes, **entonces** veo nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados de 10 en 10.
2. **Dado** cada fila, **cuando** la reviso, **entonces** tiene acciones Ver detalle, Editar y Cambiar estado.
3. **Dado** más de 10 paquetes, **cuando** avanzo de página, **entonces** el sistema muestra los siguientes conservando los filtros.

- **Interfaz:** Paquetes (listado)
- **API:** `GET /api/v1/paquetes?page&limit&estado`

### HU-23 — Buscar paquetes turísticos

**Como** Administrador  
**quiero** buscar paquetes por palabras clave de nombre, destino o descripción  
**para** encontrar rápidamente la información que necesito

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_26 (3 CA) | RF-PAQ-06, RF-PAQ-07 |

**Criterios de aceptación**

1. **Dado** que escribo «Caribe», **cuando** busco, **entonces** veo los paquetes cuyo nombre, destino o descripción contienen la palabra, con nombre, precio, destino, estado y botón Ver detalles.
2. **Dado** que no hay coincidencias, **cuando** busco, **entonces** el sistema muestra «No se encontraron paquetes con el criterio de búsqueda ingresado».

- **Interfaz:** Paquetes (buscador)
- **API:** `GET /api/v1/paquetes?q`

### HU-24 — Editar un paquete turístico

**Como** Administrador  
**quiero** editar los datos de un paquete existente  
**para** mantener actualizada la oferta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_27 (5 CA) | RF-PAQ-08, RF-PAQ-09, RF-PAQ-10, RF-PAQ-11 |

**Criterios de aceptación**

1. **Dado** un paquete, **cuando** pulso Editar, **entonces** el formulario se carga con la información actual.
2. **Dado** que cambio el precio y guardo con datos válidos, **entonces** el sistema actualiza el paquete, muestra «Paquete actualizado correctamente» y me lleva al detalle.
3. **Dado** que reduzco la capacidad por debajo de los cupos ya reservados, **cuando** guardo, **entonces** el sistema lo rechaza indicando los cupos comprometidos (409).
4. **Dado** que pulso Cancelar, **cuando** confirmo salir, **entonces** vuelvo a la vista anterior sin cambios.

- **Interfaz:** Paquetes › Editar
- **API:** `GET /api/v1/paquetes/:id`; `PUT /api/v1/paquetes/:id`

### HU-25 — Ver el detalle de un paquete

**Como** Administrador  
**quiero** ver todos los datos de un paquete  
**para** revisar su composición antes de venderlo o modificarlo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_28 (2 CA) | RF-PAQ-12 |

**Criterios de aceptación**

1. **Dado** un paquete, **cuando** abro su detalle, **entonces** veo nombre, descripción, precio desglosado (base y servicios), servicios incluidos con su proveedor, fechas, capacidad, cupos disponibles, itinerario y estado.
2. **Dado** un id inexistente, **cuando** abro el detalle, **entonces** el sistema responde «Paquete no encontrado» (404).

- **Interfaz:** Paquetes › Detalle
- **API:** `GET /api/v1/paquetes/:id`

### HU-26 — Cambiar el estado de un paquete

**Como** Administrador  
**quiero** cambiar el estado de un paquete entre borrador, publicado e inactivo  
**para** controlar qué paquetes ven y pueden reservar los clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Excel + completada | HU_29 (4 CA) | RF-PAQ-13, RF-PAQ-14, RF-PAQ-15, RF-PAQ-16 |

**Criterios de aceptación**

1. **Dado** un paquete en borrador con servicios e itinerario, **cuando** lo publico y confirmo «¿Está seguro de cambiar el estado a Publicado?», **entonces** aparece en el catálogo de clientes inmediatamente.
2. **Dado** un paquete sin servicios o sin itinerario activo, **cuando** intento publicarlo, **entonces** el sistema lo impide indicando lo que falta (409).
3. **Dado** un paquete con reservas confirmadas futuras, **cuando** intento inactivarlo, **entonces** el sistema lo impide (409).
4. **Dado** un paquete inactivo, **cuando** un cliente lo busca, **entonces** no aparece en el catálogo ni puede reservarse.

- **Interfaz:** Paquetes (selector de estado)
- **API:** `PATCH /api/v1/paquetes/:id/estado`

### HU-27 — Asociar servicios de proveedores al paquete

**Como** Administrador  
**quiero** asociar al paquete los servicios concretos de los proveedores (hotel, vuelo, actividad, traslado, seguro, alimentación) con su precio  
**para** ofrecer paquetes que integren transporte, alojamiento y actividades personalizadas

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Inferida (ficha §Objetivos 6 y §Alcance — paquetes que incluyan transporte, alojamiento y actividades) | Inferida de la ficha del proyecto | RF-PAQ-17, RF-PAQ-18, RF-PAQ-19 |

**Criterios de aceptación**

1. **Dado** un paquete en borrador, **cuando** agrego el servicio «Hotel Las Américas — habitación doble» del proveedor Hotel Las Américas con precio incluido $ 1.200.000, **entonces** queda asociado y el precio desglosado del paquete se actualiza.
2. **Dado** un proveedor sin contrato vigente en las fechas del paquete, **cuando** intento asociar uno de sus servicios, **entonces** el sistema lo impide con «El proveedor no tiene contrato vigente para esas fechas» (409).
3. **Dado** un servicio asociado, **cuando** lo retiro y confirmo, **entonces** deja de figurar en el paquete; si el paquete está publicado y queda sin servicios, el sistema lo impide.

- **Interfaz:** Paquetes › Editar › Servicios incluidos
- **API:** `POST /api/v1/paquetes/:id/servicios`; `DELETE /api/v1/paquetes/:id/servicios/:idServicio`

### HU-28 — Consultar el catálogo de paquetes

**Como** Cliente o Visitante  
**quiero** explorar los paquetes publicados filtrando por destino, tipo y precio  
**para** elegir el viaje que quiero reservar

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha §Objetivos 4 — reservar directamente en la plataforma) | Inferida de la ficha del proyecto | RF-PAQ-20, RF-PAQ-21, RF-PAQ-22, RF-PAQ-23 |

**Criterios de aceptación**

1. **Dado** paquetes publicados vigentes, **cuando** abro el catálogo, **entonces** veo tarjetas con nombre, destino, fechas, precio por persona y cupos disponibles.
2. **Dado** el catálogo, **cuando** filtro por destino nacional y precio máximo $ 3.000.000, **entonces** solo veo los paquetes que cumplen los filtros.
3. **Dado** un paquete sin cupos, **cuando** aparece en el catálogo, **entonces** se muestra como «Agotado» y no permite reservar.
4. **Dado** un paquete del catálogo, **cuando** abro su detalle, **entonces** veo descripción, servicios incluidos, itinerario día a día y políticas aplicables.

- **Interfaz:** Catálogo (público); Catálogo › Detalle del paquete
- **API:** `GET /api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax`; `GET /api/v1/catalogo/paquetes/:id`

## Épica 5: Itinerarios

> Proceso: Paquetes turísticos · Spec: `specs/005-itinerarios/spec.md` · SRS §4.5 · Actores: Administrador, Cliente

Permite crear itinerarios detallados para cada paquete turístico, con tipo, duración, fechas, precio por persona y el programa de actividades por día y hora.

### HU-29 — Crear un itinerario

**Como** Administrador  
**quiero** crear un itinerario para un paquete con nombre, tipo, actividades, duración, fechas y precio por persona  
**para** mejorar la planificación y la satisfacción del cliente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Excel + completada (se agrega el paquete al que pertenece) | HU_30 (3 CA) | RF-ITI-01, RF-ITI-02, RF-ITI-03 |

**Criterios de aceptación**

1. **Dado** el paquete «Eje Cafetero 4 días», **cuando** creo el itinerario «Tour del café» de tipo cultural, 4 días, del 10/01/2027 al 13/01/2027, precio por persona $ 1.250.000 y al menos una actividad, **entonces** el sistema lo guarda y muestra «Itinerario creado».
2. **Dado** que la duración es 4 días pero el rango de fechas es de 6, **cuando** guardo, **entonces** el sistema señala la inconsistencia (422).
3. **Dado** que no selecciono ninguna actividad o el precio es negativo, **cuando** guardo, **entonces** el sistema muestra los errores junto a los campos (422).
4. **Dado** fechas fuera del rango del paquete, **cuando** guardo, **entonces** el sistema lo rechaza (422).

- **Datos:** id_paquete (existente); nombre (3–100); descripcion (≤500); tipo (familiar | aventura | romántico | cultural); actividades (≥1); duracion_dias (1–30); fechas (fin ≥ inicio, dentro del paquete); precio_persona (> 0); estado (borrador | activo | inactivo)
- **Interfaz:** Itinerarios › Nuevo itinerario
- **API:** `POST /api/v1/paquetes/:id/itinerarios`

### HU-30 — Listar itinerarios

**Como** Administrador  
**quiero** ver la lista de itinerarios con su información principal  
**para** administrarlos y realizar acciones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_31 (3 CA) | RF-ITI-04 |

**Criterios de aceptación**

1. **Dado** itinerarios registrados, **cuando** abro Itinerarios, **entonces** veo nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados de 10 en 10, con acciones Ver, Editar y Cambiar estado.
2. **Dado** el listado, **cuando** filtro por paquete, **entonces** solo veo los itinerarios de ese paquete.

- **Interfaz:** Itinerarios (listado)
- **API:** `GET /api/v1/itinerarios?page&limit&paquete&estado`

### HU-31 — Buscar itinerarios

**Como** Administrador  
**quiero** buscar itinerarios por nombre o destino  
**para** consultar rápidamente la información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_32 (3 CA) | RF-ITI-05 |

**Criterios de aceptación**

1. **Dado** que escribo «café», **cuando** busco, **entonces** veo los itinerarios que coinciden con nombre, precio, destino del paquete, estado y botón Ver detalles.
2. **Dado** que no hay coincidencias, **cuando** busco, **entonces** veo «No se encontraron itinerarios con el criterio ingresado».

- **Interfaz:** Itinerarios (buscador)
- **API:** `GET /api/v1/itinerarios?q`

### HU-32 — Editar un itinerario

**Como** Administrador  
**quiero** editar los datos de un itinerario  
**para** mantener actualizada la planificación

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_33 (5 CA) | RF-ITI-06, RF-ITI-07 |

**Criterios de aceptación**

1. **Dado** un itinerario, **cuando** pulso Editar, **entonces** el formulario se carga con los datos actuales.
2. **Dado** datos válidos, **cuando** guardo, **entonces** el sistema actualiza el itinerario y muestra «Itinerario actualizado correctamente».
3. **Dado** datos inválidos (precio no numérico, fechas incoherentes), **cuando** guardo, **entonces** el sistema muestra los errores y no guarda.
4. **Dado** que pulso Cancelar, **cuando** confirmo, **entonces** vuelvo a la vista anterior sin cambios.

- **Interfaz:** Itinerarios › Editar
- **API:** `PUT /api/v1/itinerarios/:id`

### HU-33 — Ver el detalle de un itinerario

**Como** Administrador o Cliente  
**quiero** ver todos los datos de un itinerario  
**para** conocer el programa completo del viaje

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_34 (2 CA) | RF-ITI-08, RF-ITI-09 |

**Criterios de aceptación**

1. **Dado** un itinerario, **cuando** abro su detalle, **entonces** veo nombre, paquete, descripción, tipo, duración, fechas, precio por persona, estado y las actividades agrupadas por día con su horario y lugar.
2. **Dado** que soy Cliente, **cuando** abro el itinerario de un paquete no publicado, **entonces** el sistema responde 404.

- **Interfaz:** Itinerarios › Detalle; Catálogo › Detalle del paquete (itinerario)
- **API:** `GET /api/v1/itinerarios/:id`

### HU-34 — Cambiar el estado de un itinerario

**Como** Administrador  
**quiero** activar o inactivar un itinerario  
**para** controlar qué itinerarios están disponibles para los clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_35 (4 CA) | RF-ITI-10, RF-ITI-11 |

**Criterios de aceptación**

1. **Dado** un itinerario con actividades para todos sus días, **cuando** lo activo y confirmo, **entonces** queda visible en el detalle del paquete para los clientes.
2. **Dado** un itinerario sin actividades en algún día, **cuando** intento activarlo, **entonces** el sistema lo impide indicando los días vacíos.
3. **Dado** que es el único itinerario activo de un paquete publicado, **cuando** intento inactivarlo, **entonces** el sistema lo advierte y pide confirmación porque el paquete pasará a borrador.

- **Interfaz:** Itinerarios (selector de estado)
- **API:** `PATCH /api/v1/itinerarios/:id/estado`

### HU-35 — Programar las actividades día a día

**Como** Administrador  
**quiero** programar las actividades de cada día del itinerario con hora de inicio, hora de fin y lugar  
**para** entregar al cliente un itinerario detallado con horarios

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Inferida (ficha §Objetivos 7 — itinerarios con horarios y actividades programadas) | Inferida de la ficha del proyecto | RF-ITI-12, RF-ITI-13 |

**Criterios de aceptación**

1. **Dado** el itinerario «Tour del café» de 4 días, **cuando** agrego en el día 2 «Visita guiada a finca cafetera» de 09:00 a 12:00 en Salento, **entonces** la actividad queda programada y aparece en el detalle.
2. **Dado** una actividad de 09:00 a 12:00 en el día 2, **cuando** agrego otra de 11:00 a 13:00 el mismo día, **entonces** el sistema la rechaza por superposición (409).
3. **Dado** que indico el día 6 en un itinerario de 4 días, **cuando** guardo, **entonces** el sistema lo rechaza (422).
4. **Dado** una actividad programada, **cuando** la edito o la elimino, **entonces** el detalle se actualiza.

- **Interfaz:** Itinerarios › Detalle › Programación por días
- **API:** `POST /api/v1/itinerarios/:id/actividades`; `PUT /api/v1/actividades-itinerario/:id`; `DELETE /api/v1/actividades-itinerario/:id`

## Épica 6: Proveedores

> Proceso: Proveedores · Spec: `specs/006-proveedores/spec.md` · SRS §4.6 · Actores: Administrador

Centraliza la información de hoteles, aerolíneas, empresas de transporte, guías turísticos y otros proveedores, y los servicios que ofrecen, para controlar las relaciones comerciales.

### HU-36 — Registrar un proveedor

**Como** Administrador  
**quiero** registrar un proveedor con nombre, NIT, tipo, contacto y dirección  
**para** tener un registro completo de proveedores para su gestión y seguimiento

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada | HU_39 (3 CA) | RF-PRO-01, RF-PRO-02, RF-PRO-03 |

**Criterios de aceptación**

1. **Dado** que ingreso «Transportes Sabaneta SAS», NIT 900123456-7, tipo transporte, contacto, teléfono, correo y dirección, **cuando** confirmo, **entonces** el sistema crea el proveedor activo y muestra «Proveedor añadido exitosamente».
2. **Dado** que el NIT ya está registrado, **cuando** intento guardar, **entonces** el sistema responde «Ya existe un proveedor con ese NIT» (409).
3. **Dado** que falta un campo obligatorio o el correo es inválido, **cuando** intento guardar, **entonces** el sistema lo señala (422).

- **Datos:** nombre (3–100); nit (formato 9 dígitos + dígito de verificación, único); tipo (hotel | aerolínea | transporte | guía | operador | otro); rnt (opcional, ≤20); contacto_nombre (≤100); telefono (7–15 dígitos); correo (formato válido); direccion (≤150); ciudad (≤60)
- **Interfaz:** Proveedores › Nuevo proveedor
- **API:** `POST /api/v1/proveedores`

### HU-37 — Consultar proveedores

**Como** Administrador  
**quiero** ver y filtrar la lista de proveedores  
**para** acceder a su información cuando la necesito

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_40 (3 CA) | RF-PRO-04, RF-PRO-05, RF-PRO-06 |

**Criterios de aceptación**

1. **Dado** proveedores registrados, **cuando** abro Proveedores, **entonces** veo nombre, tipo, contacto, teléfono, estado y estado del contrato, paginados.
2. **Dado** el listado, **cuando** filtro por tipo «hotel» y estado activo y busco «Américas», **entonces** solo veo los que cumplen los criterios.
3. **Dado** que no hay proveedores o todos están inactivos, **cuando** consulto con el filtro de activos, **entonces** veo «No hay proveedores disponibles».
4. **Dado** un proveedor, **cuando** abro su detalle, **entonces** veo sus datos, servicios, contratos y transportes.

- **Interfaz:** Proveedores (listado); Proveedores › Detalle
- **API:** `GET /api/v1/proveedores?page&limit&q&tipo&estado`; `GET /api/v1/proveedores/:id`

### HU-38 — Actualizar un proveedor

**Como** Administrador  
**quiero** modificar los datos de un proveedor  
**para** mantener precisa su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_41 (3 CA) | RF-PRO-07, RF-PRO-08 |

**Criterios de aceptación**

1. **Dado** un proveedor, **cuando** cambio su teléfono y confirmo, **entonces** el sistema guarda el cambio y muestra «Cambios guardados exitosamente».
2. **Dado** que cambio el NIT por uno ya registrado, **cuando** confirmo, **entonces** el sistema responde 409.
3. **Dado** que dejo vacío un campo obligatorio, **cuando** confirmo, **entonces** el sistema lo señala (422).

- **Interfaz:** Proveedores › Editar
- **API:** `PUT /api/v1/proveedores/:id`

### HU-39 — Cambiar el estado de un proveedor

**Como** Administrador  
**quiero** activar o inactivar un proveedor  
**para** dejar de asignar proveedores con los que ya no se trabaja

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Inferida (ficha §Objetivos 10 — control de proveedores; CRUD completo del recurso) | Inferida de la ficha del proyecto | RF-PRO-09, RF-PRO-10 |

**Criterios de aceptación**

1. **Dado** un proveedor sin servicios en paquetes publicados ni transportes futuros, **cuando** lo inactivo y confirmo, **entonces** deja de ofrecerse en las asignaciones.
2. **Dado** un proveedor con transportes programados futuros, **cuando** intento inactivarlo, **entonces** el sistema lo impide y lista los compromisos (409).

- **Interfaz:** Proveedores (acción Cambiar estado)
- **API:** `PATCH /api/v1/proveedores/:id/estado`; `DELETE /api/v1/proveedores/:id (inactivación lógica)`

### HU-40 — Registrar los servicios de un proveedor

**Como** Administrador  
**quiero** registrar los servicios que ofrece cada proveedor con su tarifa  
**para** armar paquetes con servicios y costos reales

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha §Alcance — información sobre hoteles, aerolíneas, guías y otros proveedores) | Inferida de la ficha del proyecto | RF-PRO-11, RF-PRO-12 |

**Criterios de aceptación**

1. **Dado** el proveedor Hotel Las Américas, **cuando** registro «Habitación doble» de tipo hotel con tarifa $ 300.000 por noche, **entonces** el servicio queda activo y disponible para asociarlo a paquetes.
2. **Dado** una tarifa negativa, **cuando** guardo, **entonces** el sistema la rechaza (422).
3. **Dado** un servicio, **cuando** lo inactivo, **entonces** deja de ofrecerse para nuevos paquetes sin afectar los existentes.

- **Interfaz:** Proveedores › Detalle › Servicios
- **API:** `GET /api/v1/proveedores/:id/servicios`; `POST /api/v1/proveedores/:id/servicios`; `PUT /api/v1/servicios-proveedor/:id`

## Épica 7: Contratos con proveedores

> Proceso: Proveedores · Spec: `specs/007-contratos/spec.md` · SRS §4.7 · Actores: Administrador

Administra los contratos y acuerdos con los proveedores (vigencia, condiciones, tarifas pactadas) y sus otrosíes, para garantizar condiciones favorables de servicio y costos y asignar solo proveedores con contrato vigente.

### HU-41 — Registrar un contrato con un proveedor

**Como** Administrador  
**quiero** registrar un contrato con proveedor, fechas de inicio y fin y condiciones  
**para** formalizar las condiciones de servicio y costos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada | HU_42 (3 CA) | RF-CON-01, RF-CON-02, RF-CON-03 |

**Criterios de aceptación**

1. **Dado** un proveedor activo sin contrato en ejecución, **cuando** registro un contrato del 01/01/2027 al 31/12/2027 con sus condiciones, **entonces** el sistema lo crea con código único y muestra «Contrato añadido exitosamente».
2. **Dado** una fecha de fin anterior a la de inicio o condiciones vacías, **cuando** guardo, **entonces** el sistema señala el error (422).
3. **Dado** un proveedor que ya tiene un contrato en ejecución que se cruza con esas fechas, **cuando** guardo, **entonces** el sistema lo rechaza (409).
4. **Dado** que adjunto el PDF firmado de hasta 5 MB, **cuando** guardo, **entonces** queda disponible en el detalle del contrato.

- **Interfaz:** Contratos › Nuevo contrato
- **API:** `POST /api/v1/contratos`

### HU-42 — Consultar contratos

**Como** Administrador  
**quiero** ver la lista de contratos con su proveedor, fechas y estado  
**para** revisar y gestionar los contratos de proveedores

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_43 (3 CA) | RF-CON-04, RF-CON-05 |

**Criterios de aceptación**

1. **Dado** contratos registrados, **cuando** abro Contratos, **entonces** veo código, proveedor, fecha de inicio, fecha de fin y estado (en ejecución, finalizado, terminado anticipadamente).
2. **Dado** el listado, **cuando** filtro por proveedor y estado «en ejecución», **entonces** solo veo los que cumplen.
3. **Dado** que no hay contratos en ejecución, **cuando** aplico ese filtro, **entonces** veo «No hay contratos disponibles».

- **Interfaz:** Contratos (listado); Contratos › Detalle
- **API:** `GET /api/v1/contratos?page&limit&proveedor&estado&desde&hasta`; `GET /api/v1/contratos/:id`

### HU-43 — Actualizar un contrato o registrar un otrosí

**Como** Administrador  
**quiero** modificar un contrato o registrarle un otrosí  
**para** mantener las condiciones al día y mejorar la relación con los proveedores

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_44 (3 CA) | RF-CON-06, RF-CON-07, RF-CON-08 |

**Criterios de aceptación**

1. **Dado** un contrato en ejecución, **cuando** registro el otrosí n.º 1 que extiende la fecha de fin al 31/03/2028, **entonces** el sistema lo guarda, actualiza la vigencia y muestra «Otrosí registrado exitosamente».
2. **Dado** un contrato, **cuando** corrijo sus condiciones, **entonces** el sistema guarda los cambios y los registra en la bitácora.
3. **Dado** un contrato finalizado, **cuando** intento registrarle un otrosí, **entonces** el sistema lo rechaza (409).

- **Interfaz:** Contratos › Detalle › Editar / Registrar otrosí
- **API:** `PUT /api/v1/contratos/:id`; `POST /api/v1/contratos/:id/otrosies`

### HU-44 — Recibir alertas de vencimiento de contratos

**Como** Administrador  
**quiero** recibir un aviso cuando un contrato esté por vencer  
**para** renegociar a tiempo y no quedarme sin proveedor

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Inferida (ficha §Problemas 3 — control ineficiente de proveedores) | Inferida de la ficha del proyecto | RF-CON-09 |

**Criterios de aceptación**

1. **Dado** un contrato que vence en 30 días, **cuando** corre el proceso diario, **entonces** el sistema crea una alerta en el tablero y envía un correo al Administrador.
2. **Dado** un contrato vencido con servicios en paquetes publicados, **cuando** corre el proceso, **entonces** la alerta indica los paquetes afectados.

- **Interfaz:** Tablero › Alertas de contratos
- **API:** `GET /api/v1/contratos/por-vencer?dias=30`

## Épica 8: Transporte

> Proceso: Gestión de transporte · Spec: `specs/008-transporte/spec.md` · SRS §4.8 · Actores: Administrador

Gestiona los medios de transporte de los proveedores (tipo de vehículo, capacidad, disponibilidad) y su programación para los paquetes, validando que el proveedor esté activo y con contrato vigente.

### HU-45 — Registrar un transporte

**Como** Administrador  
**quiero** registrar un transporte con su proveedor, tipo de vehículo, capacidad y disponibilidad  
**para** organizar la logística del transporte de los paquetes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada | HU_36 (3 CA) | RF-TRA-01, RF-TRA-02, RF-TRA-03 |

**Criterios de aceptación**

1. **Dado** el proveedor «Transportes Sabaneta SAS» activo con contrato en ejecución, **cuando** registro una buseta de placa TSX123 con capacidad 19, **entonces** el sistema crea el transporte disponible y muestra «Transporte añadido exitosamente».
2. **Dado** que falta la capacidad o es 0, **cuando** guardo, **entonces** el sistema lo señala (422).
3. **Dado** un proveedor inactivo o sin contrato en ejecución, **cuando** intento registrarle un transporte, **entonces** el sistema lo rechaza con «El proveedor no tiene contrato vigente» (409).
4. **Dado** que la placa ya existe para ese proveedor, **cuando** guardo, **entonces** el sistema responde 409.

- **Datos:** id_proveedor (activo, tipo transporte o aerolínea); tipo_vehiculo; placa_o_codigo (≤15, único por proveedor); capacidad (1–500); disponibilidad (disponible | en_servicio | mantenimiento)
- **Interfaz:** Transporte › Registrar transporte
- **API:** `POST /api/v1/transportes`

### HU-46 — Consultar transportes

**Como** Administrador  
**quiero** ver y filtrar la lista de transportes  
**para** revisar y gestionar los transportes asignados a los paquetes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_37 (3 CA) | RF-TRA-04, RF-TRA-05 |

**Criterios de aceptación**

1. **Dado** transportes registrados, **cuando** abro Transporte, **entonces** veo proveedor, tipo de vehículo, placa, capacidad, disponibilidad y paquetes asignados, paginados.
2. **Dado** el listado, **cuando** filtro por tipo, disponibilidad o paquete, **entonces** solo veo los que cumplen.
3. **Dado** que no hay transportes registrados, **cuando** abro el listado, **entonces** veo «No hay transportes disponibles».

- **Interfaz:** Transporte (listado); Transporte › Detalle
- **API:** `GET /api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete`; `GET /api/v1/transportes/:id`

### HU-47 — Validar el contrato de los proveedores de transporte

**Como** Administrador  
**quiero** ver los proveedores de transporte con el estado de su contrato  
**para** asignar solo proveedores con contratos vigentes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_38 (3 CA) | RF-TRA-06, RF-TRA-07 |

**Criterios de aceptación**

1. **Dado** proveedores de transporte, **cuando** abro Validación de contratos, **entonces** veo cada proveedor con estado (activo/inactivo), contrato vigente y fecha de vencimiento.
2. **Dado** el listado, **cuando** filtro por contrato inactivo, **entonces** solo veo los proveedores sin contrato vigente, marcados «No disponible para asignaciones».
3. **Dado** un proveedor con contrato inactivo, **cuando** intento asignar uno de sus transportes, **entonces** el sistema muestra el mensaje y no permite la asignación.

- **Interfaz:** Transporte › Validación de contratos
- **API:** `GET /api/v1/proveedores?tipo=transporte&contrato=vigente|no_vigente`

### HU-48 — Actualizar o inactivar un transporte

**Como** Administrador  
**quiero** modificar los datos o la disponibilidad de un transporte, o inactivarlo  
**para** mantener actualizada la flota disponible

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Inferida (CRUD completo del recurso Transportes) | Inferida de la ficha del proyecto | RF-TRA-08, RF-TRA-09 |

**Criterios de aceptación**

1. **Dado** un transporte, **cuando** cambio su disponibilidad a mantenimiento, **entonces** el sistema lo guarda y lista las programaciones futuras afectadas.
2. **Dado** un transporte con programaciones futuras, **cuando** intento inactivarlo, **entonces** el sistema lo impide (409).
3. **Dado** datos válidos, **cuando** edito la capacidad, **entonces** no puede quedar por debajo de los cupos asignados en programaciones futuras.

- **Interfaz:** Transporte › Editar
- **API:** `PUT /api/v1/transportes/:id`; `DELETE /api/v1/transportes/:id (inactivación lógica)`

### HU-49 — Programar el transporte de un paquete

**Como** Administrador  
**quiero** asignar un transporte a un paquete con fecha y hora de salida, punto de encuentro y regreso  
**para** coordinar la logística del viaje y ofrecer el transporte en la reserva

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (HU_36 «asignación a paquetes» + ficha §Alcance — planificación de transporte) | Inferida de la ficha del proyecto | RF-TRA-10, RF-TRA-11 |

**Criterios de aceptación**

1. **Dado** el paquete «Eje Cafetero 4 días» y la buseta TSX123 disponible, **cuando** la programo con salida el 10/01/2027 a las 05:00 desde «Parque de Sabaneta» y regreso el 13/01/2027, **entonces** la programación queda creada y se ofrece al reservar el paquete.
2. **Dado** que la buseta ya está programada en fechas que se cruzan, **cuando** intento programarla, **entonces** el sistema lo rechaza (409).
3. **Dado** una fecha de salida fuera del contrato vigente del proveedor, **cuando** guardo, **entonces** el sistema lo rechaza.

- **Interfaz:** Paquetes › Detalle › Transporte programado
- **API:** `POST /api/v1/paquetes/:id/transportes`; `GET /api/v1/paquetes/:id/transportes`

## Épica 9: Reservas

> Proceso: Gestión de reservas · Spec: `specs/009-reservas/spec.md` · SRS §4.9 · Actores: Cliente, Administrador

Permite a los clientes reservar paquetes con su transporte y pasajeros en un flujo unificado, y al personal supervisar, modificar y cancelar reservas desde un panel centralizado, evitando sobreventa.

### HU-50 — Reservar un paquete con su transporte

**Como** Cliente  
**quiero** reservar un paquete y su transporte en un solo formulario, agregando los pasajeros  
**para** planificar mi viaje completo en un solo lugar, ahorrando tiempo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 8 pts | Excel + completada | HU_46 | RF-RES-01, RF-RES-02, RF-RES-03, RF-RES-04, RF-RES-05 |

**Criterios de aceptación**

1. **Dado** que inicié sesión y elegí el paquete «Eje Cafetero 4 días», **cuando** selecciono el transporte programado compatible con sus fechas, agrego 2 pasajeros con datos completos (yo marcado como principal, con mis datos autocompletados) y confirmo el resumen, **entonces** el sistema crea la reserva pendiente con código, valor total calculado y descuenta los cupos.
2. **Dado** que el paquete tiene 1 cupo disponible, **cuando** intento reservar para 2 pasajeros, **entonces** el sistema lo rechaza con «Cupos insuficientes: quedan 1» (409).
3. **Dado** que un pasajero tiene datos incompletos o selecciono un transporte con fechas incompatibles, **cuando** intento avanzar, **entonces** el sistema señala el error y el botón «Confirmar y pagar» permanece desactivado.
4. **Dado** el paso de resumen, **cuando** lo reviso, **entonces** veo los pasajeros, el paquete, el transporte, el valor total y las políticas de cancelación, con opción de editar cualquier sección.
5. **Dado** la reserva creada, **cuando** termina el proceso, **entonces** recibo el comprobante con los datos de todos los pasajeros y la confirmación por correo.

- **Datos:** id_paquete (publicado, con cupos); id_programacion (opcional, del mismo paquete); pasajeros (1..cupos): nombre_completo (3–100), tipo_documento, numero_documento (5–20, sin repetir en la reserva), fecha_nacimiento (pasada), telefono (opcional); autorización de datos de los pasajeros
- **Interfaz:** Portal del cliente › Reservar (asistente de 4 pasos)
- **API:** `POST /api/v1/reservas`; `GET /api/v1/catalogo/paquetes/:id/disponibilidad`

### HU-51 — Supervisar las reservas en un panel

**Como** Administrador  
**quiero** ver todas las reservas en un panel con filtros y alertas  
**para** garantizar la operación y dar soporte inmediato a los clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel (parte «Panel de control centralizado» de HU_45) | HU_45 | RF-RES-06, RF-RES-07, RF-RES-08 |

**Criterios de aceptación**

1. **Dado** reservas registradas, **cuando** abro el panel, **entonces** veo código, cliente, paquete, fechas de viaje, pasajeros, valor, estado y alertas visuales: documentación incompleta (rojo), pago pendiente (amarillo) y cambios recientes (azul).
2. **Dado** el panel, **cuando** filtro por fechas de viaje, estado, destino, proveedor o cliente (nombre, correo o id), **entonces** solo veo las reservas que cumplen.
3. **Dado** una reserva, **cuando** pulso «Contactar cliente», **entonces** se abre WhatsApp Web o el correo con los datos de la reserva precargados.
4. **Dado** una reserva, **cuando** abro su detalle, **entonces** veo el voucher para reenviar, las políticas de cancelación aplicables y el historial de interacciones del cliente.

- **Interfaz:** Reservas › Panel; Reservas › Detalle
- **API:** `GET /api/v1/reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente`; `GET /api/v1/reservas/:id`; `POST /api/v1/reservas/:id/voucher/envio`

### HU-52 — Confirmar, modificar o cancelar una reserva

**Como** Administrador  
**quiero** confirmar, editar, reasignar proveedor o cancelar una reserva desde el panel  
**para** resolver cambios de los clientes sin perder información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel (parte «Gestión de reservas» de HU_45) | HU_45 | RF-RES-09, RF-RES-10, RF-RES-11, RF-RES-12 |

**Criterios de aceptación**

1. **Dado** una reserva pendiente con cupos validados con los proveedores, **cuando** la confirmo, **entonces** pasa a confirmada y el cliente recibe la confirmación con el voucher.
2. **Dado** una reserva confirmada, **cuando** cambio las fechas a otro transporte programado o agrego un pasajero, **entonces** el sistema valida cupos, recalcula el valor y registra el cambio como reciente.
3. **Dado** que el cambio supera los cupos disponibles o deja fechas incoherentes, **cuando** guardo, **entonces** el sistema lo bloquea con el motivo (409).
4. **Dado** una reserva, **cuando** la cancelo con motivo y marco «Notificar al cliente», **entonces** pasa a cancelada, libera los cupos y el cliente recibe la notificación.

- **Interfaz:** Reservas › Detalle (Confirmar, Editar, Reasignar, Cancelar)
- **API:** `PATCH /api/v1/reservas/:id/confirmacion`; `PUT /api/v1/reservas/:id`; `PATCH /api/v1/reservas/:id/cancelacion`

### HU-53 — Consultar mis reservas y generar el informe de viaje

**Como** Cliente  
**quiero** ver mis reservas y generar un informe PDF de cada viaje  
**para** tener a la mano toda la información y documentación de mis viajes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 5 pts | Matriz Excel | HU_47 | RF-RES-13, RF-RES-14, RF-RES-15 |

**Criterios de aceptación**

1. **Dado** que tengo reservas, **cuando** abro Mis reservas, **entonces** veo las activas e históricas con código, paquete, fechas, estado y el botón «Generar informe» con ícono de PDF.
2. **Dado** una reserva confirmada, **cuando** genero el informe, **entonces** descargo un PDF con encabezado (nombre, número de reserva, fecha de emisión), viaje (fechas, destinos, itinerario diario), transporte (tipo, horarios, punto de encuentro), alojamiento (hotel, dirección, teléfono, check-in/out, políticas) y documentación requerida con enlaces oficiales.
3. **Dado** una reserva de otro cliente, **cuando** intento generar su informe, **entonces** el sistema responde 403.

- **Interfaz:** Portal del cliente › Mis reservas; Mis reservas › Detalle
- **API:** `GET /api/v1/clientes/me/reservas`; `GET /api/v1/reservas/:id/informe.pdf`

### HU-54 — Cancelar mi reserva

**Como** Cliente  
**quiero** cancelar una reserva antes del viaje  
**para** liberar mi cupo cuando no pueda viajar

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha §Problemas 1 — gestión de reservas; política de cancelación del panel HU_45) | Inferida de la ficha del proyecto | RF-RES-16, RF-RES-17 |

**Criterios de aceptación**

1. **Dado** una reserva pendiente o confirmada cuyo viaje no ha iniciado, **cuando** la cancelo indicando el motivo, **entonces** pasa a cancelada, se liberan los cupos y veo la política aplicada (reembolso o penalidad según TBD-04).
2. **Dado** que el viaje ya inició o la reserva está finalizada, **cuando** intento cancelarla, **entonces** el sistema lo impide (409).
3. **Dado** la cancelación, **cuando** se registra, **entonces** el personal la ve marcada como cambio reciente en el panel.

- **Interfaz:** Portal del cliente › Mis reservas › Cancelar
- **API:** `PATCH /api/v1/reservas/:id/cancelacion`

## Épica 10: Confirmaciones y notificaciones automáticas

> Proceso: Gestión de reservas · Spec: `specs/010-notificaciones/spec.md` · SRS §4.10 · Actores: Administrador, Cliente

Envía automáticamente a los clientes la confirmación de su reserva, los recordatorios antes del viaje y los avisos de cambios o cancelaciones, con plantillas editables y registro de cada envío.

### HU-55 — Configurar las notificaciones automáticas

**Como** Administrador  
**quiero** activar o desactivar las notificaciones y editar sus plantillas  
**para** mejorar la comunicación con los clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 5 pts | Matriz Excel (fila sin código) | SIN-CODIGO-F156 | RF-NOT-01, RF-NOT-02 |

**Criterios de aceptación**

1. **Dado** el panel de notificaciones, **cuando** apago el interruptor global, **entonces** no se envía ninguna notificación automática hasta encenderlo.
2. **Dado** el tipo «Recordatorio», **cuando** lo desactivo, **entonces** no se envían recordatorios pero sí confirmaciones y cambios.
3. **Dado** la plantilla de confirmación, **cuando** edito su asunto y cuerpo con la variable {nombre_cliente} y guardo, **entonces** los siguientes envíos usan el nuevo texto con la variable reemplazada.
4. **Dado** una variable no válida en la plantilla, **cuando** guardo, **entonces** el sistema la rechaza indicando las variables permitidas (422).

- **Interfaz:** Configuración › Notificaciones
- **API:** `GET /api/v1/notificaciones/configuracion`; `PUT /api/v1/notificaciones/configuracion`; `PUT /api/v1/plantillas-notificacion/:tipo`

### HU-56 — Enviar la confirmación de reserva

**Como** Cliente  
**quiero** recibir automáticamente la confirmación de mi reserva por correo  
**para** tener la certeza de que mi viaje quedó reservado

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (fila sin código) + ficha §Alcance — confirmaciones automáticas | SIN-CODIGO-F156 | RF-NOT-03, RF-NOT-04 |

**Criterios de aceptación**

1. **Dado** que mi reserva pasa a confirmada, **cuando** ocurre el evento, **entonces** recibo en menos de 2 minutos un correo con el resumen de la reserva, el voucher en PDF adjunto y los próximos pasos.
2. **Dado** que el envío falla, **cuando** el sistema reintenta 3 veces sin éxito, **entonces** el envío queda registrado como fallo con el error.

- **Interfaz:** (correo) Plantilla de confirmación
- **API:** `(servicio interno de notificaciones disparado por PATCH /api/v1/reservas/:id/confirmacion)`

### HU-57 — Enviar recordatorios y avisos de cambios

**Como** Cliente  
**quiero** recibir un recordatorio 48 horas antes del viaje y avisos inmediatos de cambios o cancelaciones  
**para** prepararme para el viaje y enterarme a tiempo de cualquier novedad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel (fila sin código) | SIN-CODIGO-F156 | RF-NOT-05, RF-NOT-06 |

**Criterios de aceptación**

1. **Dado** una reserva confirmada con salida el 10/01/2027 a las 05:00, **cuando** son las 05:00 del 08/01/2027, **entonces** recibo el recordatorio con itinerario, documentación requerida y contacto de emergencia.
2. **Dado** que la agencia modifica o cancela mi reserva, **cuando** guarda el cambio, **entonces** recibo de inmediato el aviso con los cambios, nuevos horarios y políticas.

- **Interfaz:** (correo) Plantillas de recordatorio, cambio y cancelación
- **API:** `(tarea programada cada 15 minutos y servicio interno de notificaciones)`

### HU-58 — Consultar el registro de envíos y reenviar

**Como** Administrador  
**quiero** ver el historial de notificaciones enviadas y reenviar las fallidas  
**para** asegurar que todos los clientes reciban su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel (fila sin código) | SIN-CODIGO-F156 | RF-NOT-07, RF-NOT-08 |

**Criterios de aceptación**

1. **Dado** envíos realizados, **cuando** abro el registro, **entonces** veo fecha, tipo, destinatario, reserva y estado (éxito/fallo), con filtro por estado.
2. **Dado** un envío fallido, **cuando** pulso Reenviar, **entonces** el sistema lo envía de nuevo y registra el nuevo resultado.

- **Interfaz:** Configuración › Notificaciones › Registro de envíos
- **API:** `GET /api/v1/envios-notificacion?estado&tipo`; `POST /api/v1/envios-notificacion/:id/reenvio`

## Épica 11: Ventas y pagos

> Proceso: Gestión de ventas · Spec: `specs/011-ventas-pagos/spec.md` · SRS §4.11 · Actores: Administrador, Cliente

Formaliza el cobro de las reservas confirmadas: registra la venta, los pagos y abonos con diferentes métodos, emite comprobantes y permite consultar el historial y conciliar la caja.

### HU-59 — Registrar una venta asociada a una reserva

**Como** Administrador  
**quiero** registrar la venta de una reserva confirmada  
**para** formalizar el cobro del servicio y emitir el comprobante

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_48 (3 CA) | RF-VEN-01, RF-VEN-02, RF-VEN-03 |

**Criterios de aceptación**

1. **Dado** la reserva confirmada RV-2026-0154 por $ 5.000.000, **cuando** registro la venta, **entonces** el sistema la crea pendiente con monto $ 5.000.000, fecha y hora automáticas y saldo igual al monto.
2. **Dado** una reserva pendiente o cancelada, **cuando** intento registrar su venta, **entonces** el sistema lo rechaza con «La reserva debe estar confirmada» (409).
3. **Dado** que la reserva ya tiene una venta activa, **cuando** intento registrar otra, **entonces** el sistema responde 409.
4. **Dado** la venta pagada, **cuando** la consulto, **entonces** puedo descargar el comprobante en PDF.

- **Interfaz:** Ventas › Nueva venta; Reservas › Detalle (Registrar venta)
- **API:** `POST /api/v1/ventas`; `GET /api/v1/ventas/:id/comprobante.pdf`

### HU-60 — Registrar pagos y abonos

**Como** Administrador  
**quiero** registrar pagos o abonos de una venta con tarjeta, transferencia o efectivo  
**para** ofrecer flexibilidad de pago al cliente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada (la ficha incluye abonos) | HU_49 (3 CA) | RF-VEN-04, RF-VEN-05, RF-VEN-06 |

**Criterios de aceptación**

1. **Dado** una venta pendiente con saldo $ 5.000.000, **cuando** registro un abono por transferencia de $ 2.000.000 con su referencia, **entonces** el saldo queda en $ 3.000.000 y se emite el comprobante del abono.
2. **Dado** un pago con tarjeta rechazado por la pasarela, **cuando** lo registro, **entonces** la venta sigue pendiente y se muestra el motivo del rechazo.
3. **Dado** el pago rechazado, **cuando** reintento con otro método, **entonces** se registra un nuevo pago en la misma venta sin duplicarla.
4. **Dado** un pago mayor al saldo, **cuando** intento registrarlo, **entonces** el sistema lo rechaza (422); cuando el saldo llega a 0, la venta pasa a pagada.

- **Datos:** metodo (tarjeta | transferencia | efectivo); valor (> 0, ≤ saldo); referencia (4–40, obligatoria salvo efectivo); resultado (aprobado | rechazado); motivo_rechazo (si rechazado)
- **Interfaz:** Ventas › Detalle › Registrar pago
- **API:** `POST /api/v1/ventas/:id/pagos`

### HU-61 — Consultar el historial de ventas

**Como** Administrador  
**quiero** consultar las ventas por rango de fechas  
**para** analizar ingresos y conciliar la caja

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Excel + completada | HU_50 (1 CA) | RF-VEN-07, RF-VEN-08 |

**Criterios de aceptación**

1. **Dado** ventas registradas, **cuando** filtro del 01/12/2026 al 31/12/2026, **entonces** veo fecha, reserva, cliente, monto, saldo, método de los pagos y estado, con el total vendido y el total recaudado.
2. **Dado** el historial, **cuando** filtro por estado o método de pago, **entonces** los totales se recalculan.
3. **Dado** el historial, **cuando** lo exporto, **entonces** descargo un CSV con las ventas filtradas.

- **Interfaz:** Ventas (historial)
- **API:** `GET /api/v1/ventas?desde&hasta&estado&metodo&formato`

### HU-62 — Anular una venta

**Como** Administrador  
**quiero** anular una venta registrada por error o por cancelación de la reserva  
**para** mantener la información financiera correcta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (control de ventas y cancelaciones) | Inferida de la ficha del proyecto | RF-VEN-09, RF-VEN-10 |

**Criterios de aceptación**

1. **Dado** una venta pendiente sin pagos, **cuando** la anulo con motivo, **entonces** queda anulada y deja de sumar en el historial.
2. **Dado** una venta con pagos aprobados, **cuando** la anulo, **entonces** queda anulada con reembolso pendiente por el valor pagado, según la política de cancelación.
3. **Dado** que no escribo el motivo, **cuando** confirmo, **entonces** el sistema lo exige (422).

- **Interfaz:** Ventas › Detalle (Anular)
- **API:** `PATCH /api/v1/ventas/:id/anulacion`

## Épica 12: Relación con clientes (CRM)

> Proceso: CRM · Spec: `specs/012-crm-clientes/spec.md` · SRS §4.12 · Actores: Administrador, Cliente

Registra y gestiona la información de los clientes, sus preferencias, interacciones, clasificación por intereses e historial de reservas, y atiende sus peticiones, quejas y reclamos.

### HU-63 — Registrar una interacción con un cliente

**Como** Administrador  
**quiero** registrar las interacciones con un cliente (llamada, correo, reunión, encuesta, WhatsApp)  
**para** dar seguimiento a sus preferencias y solicitudes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_51 (2 CA) | RF-CRM-01 |

**Criterios de aceptación**

1. **Dado** un cliente, **cuando** registro una llamada con descripción y resultado, **entonces** el sistema la guarda con la fecha y hora automáticas y el usuario que la registró.
2. **Dado** que no selecciono el tipo o la descripción está vacía, **cuando** guardo, **entonces** el sistema lo señala (422).

- **Interfaz:** Clientes › Detalle › Nueva interacción
- **API:** `POST /api/v1/clientes/:id/interacciones`

### HU-64 — Clasificar a los clientes por intereses

**Como** Administrador  
**quiero** asignar categorías de interés a los clientes y filtrarlos por categoría  
**para** ofrecer un servicio personalizado y dirigir campañas

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_52 (2 CA) | RF-CRM-02, RF-CRM-03 |

**Criterios de aceptación**

1. **Dado** un cliente, **cuando** le asigno las categorías «Caribe» y «Familiar», **entonces** quedan en su ficha.
2. **Dado** clientes clasificados, **cuando** filtro por «Aventura», **entonces** veo solo los clientes con esa categoría y puedo exportar su nombre y correo para una campaña.
3. **Dado** una categoría nueva, **cuando** la creo con un nombre ya existente, **entonces** el sistema responde 409.

- **Interfaz:** Clientes (filtro por categoría); Clientes › Detalle › Categorías
- **API:** `GET /api/v1/categorias-interes`; `POST /api/v1/categorias-interes`; `PUT /api/v1/clientes/:id/categorias`; `GET /api/v1/clientes?categoria`

### HU-65 — Consultar el historial completo de un cliente

**Como** Administrador  
**quiero** ver en una sola vista las interacciones y las reservas de un cliente  
**para** tomar decisiones informadas de atención y fidelización

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_53 (1 CA) | RF-CRM-04 |

**Criterios de aceptación**

1. **Dado** un cliente, **cuando** abro su historial, **entonces** veo en una sola vista sus datos, categorías, reservas (paquete, fechas, estado, valor), ventas, interacciones, PQR y encuestas, ordenados por fecha.
2. **Dado** un cliente sin reservas, **cuando** abro su historial, **entonces** veo «Sin reservas registradas» y sus interacciones.

- **Interfaz:** Clientes › Historial
- **API:** `GET /api/v1/clientes/:id/historial`

### HU-66 — Registrar y actualizar la ficha del cliente

**Como** Administrador o Cliente  
**quiero** registrar y actualizar los datos y preferencias del cliente  
**para** conocerlo mejor y atenderlo de forma personalizada

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha §Objetivos 8 — registrar y gestionar la información de los clientes y sus preferencias) | Inferida de la ficha del proyecto | RF-CRM-05, RF-CRM-06, RF-CRM-07, RF-CRM-08 |

**Criterios de aceptación**

1. **Dado** un cliente atendido en la oficina sin cuenta, **cuando** el personal registra su documento, nombre, correo, celular y preferencias con su autorización de datos, **entonces** se crea su ficha sin usuario.
2. **Dado** un documento ya registrado, **cuando** se intenta crear otra ficha, **entonces** el sistema responde 409 y ofrece abrir la existente.
3. **Dado** que soy Cliente, **cuando** actualizo mi celular y mis preferencias en Mi perfil, **entonces** se guardan en mi ficha.
4. **Dado** el listado de clientes, **cuando** busco por documento, nombre o correo, **entonces** veo los que coinciden.

- **Interfaz:** Clientes (listado y nuevo); Portal del cliente › Mi perfil
- **API:** `POST /api/v1/clientes`; `GET /api/v1/clientes?q`; `PUT /api/v1/clientes/:id`; `PUT /api/v1/clientes/me`

### HU-67 — Radicar una PQR

**Como** Cliente  
**quiero** radicar una petición, queja, reclamo o sugerencia, opcionalmente asociada a una reserva  
**para** ser atendido aunque la oficina esté cerrada

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha §Problemas 2 — ausencia de canales para atender PQR de forma continua) | Inferida de la ficha del proyecto | RF-CRM-09, RF-CRM-10 |

**Criterios de aceptación**

1. **Dado** que inicié sesión, **cuando** radico un reclamo asociado a mi reserva con su descripción, **entonces** el sistema le asigna un número de radicado, me lo muestra y me lo envía por correo.
2. **Dado** una descripción vacía o de más de 1000 caracteres, **cuando** radico, **entonces** el sistema lo señala (422).
3. **Dado** mis PQR, **cuando** abro Mis PQR, **entonces** veo radicado, tipo, fecha, estado y respuesta.

- **Interfaz:** Portal del cliente › PQR
- **API:** `POST /api/v1/pqr`; `GET /api/v1/clientes/me/pqr`

### HU-68 — Responder una PQR

**Como** Administrador  
**quiero** gestionar y responder las PQR de los clientes  
**para** atenderlas a tiempo y cuidar la reputación de la agencia

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha §Problemas 2) | Inferida de la ficha del proyecto | RF-CRM-11, RF-CRM-12 |

**Criterios de aceptación**

1. **Dado** PQR radicadas, **cuando** abro la bandeja, **entonces** las veo con radicado, cliente, tipo, días transcurridos y estado, resaltando las que superan 10 días.
2. **Dado** una PQR, **cuando** registro la respuesta, **entonces** pasa a respondida, se registra la fecha y el cliente recibe la respuesta por correo.
3. **Dado** una PQR respondida, **cuando** la cierro, **entonces** ya no admite cambios.

- **Interfaz:** Clientes › PQR (bandeja)
- **API:** `GET /api/v1/pqr?estado`; `PATCH /api/v1/pqr/:id/respuesta`; `PATCH /api/v1/pqr/:id/cierre`

## Épica 13: Medición del desempeño

> Proceso: Medición del desempeño · Spec: `specs/013-desempeno/spec.md` · SRS §4.13 · Actores: Administrador, Cliente

Recopila la retroalimentación de los clientes y genera reportes e indicadores sobre paquetes, itinerarios, transporte, reservas y ventas, para decidir precios, promociones y mejoras del servicio.

### HU-69 — Recopilar la retroalimentación de los viajes

**Como** Administrador  
**quiero** enviar encuestas de satisfacción y recibir comentarios de los clientes  
**para** evaluar la calidad de la experiencia

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_67 (3 CA) | RF-DES-01, RF-DES-02, RF-DES-03 |

**Criterios de aceptación**

1. **Dado** una reserva que pasa a finalizada, **cuando** termina el viaje, **entonces** el cliente recibe un enlace a la encuesta de satisfacción (calificación de 1 a 5 por aspecto y comentario).
2. **Dado** la encuesta, **cuando** el cliente marca «Enviar de forma anónima», **entonces** se guarda sin datos que lo identifiquen.
3. **Dado** una reserva ya calificada, **cuando** el cliente intenta responder otra vez, **entonces** el sistema lo impide.

- **Interfaz:** Portal del cliente › Encuesta de satisfacción
- **API:** `POST /api/v1/encuestas`; `GET /api/v1/encuestas/pendientes`

### HU-70 — Analizar la retroalimentación

**Como** Administrador  
**quiero** analizar los comentarios y calificaciones por paquete, proveedor y aspecto  
**para** identificar áreas de mejora y tomar decisiones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 5 pts | Matriz Excel | HU_68 (3 CA) | RF-DES-04, RF-DES-05, RF-DES-06 |

**Criterios de aceptación**

1. **Dado** encuestas en un periodo, **cuando** abro el análisis, **entonces** veo el promedio por aspecto, por paquete y por proveedor y su evolución mensual en gráficos.
2. **Dado** los comentarios, **cuando** asigno una categoría (p. ej. «puntualidad del transporte»), **entonces** puedo filtrar y contar comentarios por categoría.
3. **Dado** un aspecto con promedio menor a 3, **cuando** consulto, **entonces** el sistema lo resalta como área de mejora.

- **Interfaz:** Desempeño › Retroalimentación
- **API:** `GET /api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor`; `PATCH /api/v1/encuestas/:id/categoria`

### HU-71 — Generar informes personalizados

**Como** Administrador  
**quiero** generar informes sobre la ejecución de paquetes, itinerarios y transporte con métricas y recomendaciones  
**para** compartirlos con los interesados internos y externos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 5 pts | Excel + completada | HU_69 (3 CA) | RF-DES-07, RF-DES-08, RF-DES-09 |

**Criterios de aceptación**

1. **Dado** que elijo el periodo, los paquetes y las métricas (reservas, ocupación de cupos, ingresos, calificación, uso de transporte), **cuando** genero el informe, **entonces** veo las métricas con gráficos y un campo para escribir recomendaciones.
2. **Dado** el informe, **cuando** lo exporto, **entonces** descargo PDF o Excel (la exportación a PowerPoint queda pendiente, TBD-07).
3. **Dado** el informe, **cuando** lo envío a una lista de correos, **entonces** cada destinatario recibe el PDF.

- **Interfaz:** Desempeño › Informes personalizados
- **API:** `POST /api/v1/desempeno/informes`; `GET /api/v1/desempeno/informes/:id?formato`; `POST /api/v1/desempeno/informes/:id/envio`

### HU-72 — Generar reportes de reservas e ingresos

**Como** Administrador  
**quiero** generar reportes diarios o semanales de reservas, ingresos y cancelaciones, y por proveedor  
**para** seguir la operación y negociar con los proveedores

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel (parte «Reportes y analytics» de HU_45) | HU_45 | RF-DES-10, RF-DES-11, RF-DES-12 |

**Criterios de aceptación**

1. **Dado** una semana, **cuando** genero el reporte, **entonces** veo reservas confirmadas, ingresos recaudados y cancelaciones por día.
2. **Dado** un periodo, **cuando** genero el reporte por proveedor, **entonces** veo cuántas reservas y pasajeros usaron cada hotel, aerolínea o transportador.
3. **Dado** cualquier reporte, **cuando** lo exporto, **entonces** puedo descargarlo en PDF, Excel o CSV.

- **Interfaz:** Desempeño › Reportes
- **API:** `GET /api/v1/reportes/reservas?periodo&desde&hasta&formato`; `GET /api/v1/reportes/proveedores?desde&hasta&formato`

### HU-73 — Consultar el tablero de indicadores

**Como** Administrador  
**quiero** ver en un tablero los indicadores clave de la agencia  
**para** tomar decisiones sobre precios, promociones y servicio con datos reales

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 5 pts | Inferida (ficha §Problemas 4 — análisis limitado de datos) | Inferida de la ficha del proyecto | RF-DES-13, RF-DES-14 |

**Criterios de aceptación**

1. **Dado** que abro el Tablero, **cuando** carga, **entonces** veo reservas del mes, ingresos del mes frente al mes anterior, ocupación de cupos por paquete, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer.
2. **Dado** el tablero, **cuando** cambio el periodo, **entonces** los indicadores se recalculan.
3. **Dado** un periodo sin datos, **cuando** consulto, **entonces** los indicadores muestran 0 sin errores.

- **Interfaz:** Tablero (inicio del Administrador)
- **API:** `GET /api/v1/indicadores?periodo`

## Anexo A. Cobertura RF → HU

| RF | Historia | Prioridad |
|---|---|---|
| RF-ROL-01 | HU-01 | Alta |
| RF-ROL-02 | HU-01 | Alta |
| RF-ROL-03 | HU-01 | Alta |
| RF-ROL-04 | HU-02 | Alta |
| RF-ROL-05 | HU-02 | Alta |
| RF-ROL-06 | HU-03 | Media |
| RF-ROL-07 | HU-03 | Media |
| RF-ROL-08 | HU-04 | Alta |
| RF-ROL-09 | HU-04 | Alta |
| RF-ROL-10 | HU-05 | Media |
| RF-ROL-11 | HU-05 | Media |
| RF-ROL-12 | HU-06 | Alta |
| RF-ROL-13 | HU-06 | Alta |
| RF-ROL-14 | HU-06 | Alta |
| RF-ROL-15 | HU-07 | Media |
| RF-ROL-16 | HU-07 | Media |
| RF-ROL-17 | HU-08 | Media |
| RF-ROL-18 | HU-08 | Media |
| RF-USR-01 | HU-09 | Alta |
| RF-USR-02 | HU-09 | Alta |
| RF-USR-03 | HU-09 | Alta |
| RF-USR-04 | HU-10 | Alta |
| RF-USR-05 | HU-10 | Alta |
| RF-USR-06 | HU-11 | Media |
| RF-USR-07 | HU-11 | Media |
| RF-USR-08 | HU-12 | Media |
| RF-USR-09 | HU-12 | Media |
| RF-USR-10 | HU-13 | Media |
| RF-USR-11 | HU-13 | Media |
| RF-USR-12 | HU-14 | Alta |
| RF-USR-13 | HU-14 | Alta |
| RF-USR-14 | HU-14 | Alta |
| RF-USR-15 | HU-15 | Baja |
| RF-ACC-01 | HU-16 | Alta |
| RF-ACC-02 | HU-16 | Alta |
| RF-ACC-03 | HU-16 | Alta |
| RF-ACC-04 | HU-16 | Alta |
| RF-ACC-05 | HU-17 | Alta |
| RF-ACC-06 | HU-18 | Alta |
| RF-ACC-07 | HU-18 | Alta |
| RF-ACC-08 | HU-18 | Alta |
| RF-ACC-09 | HU-19 | Alta |
| RF-ACC-10 | HU-19 | Alta |
| RF-ACC-11 | HU-19 | Alta |
| RF-ACC-12 | HU-20 | Alta |
| RF-ACC-13 | HU-20 | Alta |
| RF-ACC-14 | HU-20 | Alta |
| RF-PAQ-01 | HU-21 | Alta |
| RF-PAQ-02 | HU-21 | Alta |
| RF-PAQ-03 | HU-21 | Alta |
| RF-PAQ-04 | HU-22 | Alta |
| RF-PAQ-05 | HU-22 | Alta |
| RF-PAQ-06 | HU-23 | Media |
| RF-PAQ-07 | HU-23 | Media |
| RF-PAQ-08 | HU-24 | Alta |
| RF-PAQ-09 | HU-24 | Alta |
| RF-PAQ-10 | HU-24 | Alta |
| RF-PAQ-11 | HU-24 | Alta |
| RF-PAQ-12 | HU-25 | Media |
| RF-PAQ-13 | HU-26 | Alta |
| RF-PAQ-14 | HU-26 | Alta |
| RF-PAQ-15 | HU-26 | Alta |
| RF-PAQ-16 | HU-26 | Alta |
| RF-PAQ-17 | HU-27 | Alta |
| RF-PAQ-18 | HU-27 | Alta |
| RF-PAQ-19 | HU-27 | Alta |
| RF-PAQ-20 | HU-28 | Alta |
| RF-PAQ-21 | HU-28 | Alta |
| RF-PAQ-22 | HU-28 | Alta |
| RF-PAQ-23 | HU-28 | Alta |
| RF-ITI-01 | HU-29 | Alta |
| RF-ITI-02 | HU-29 | Alta |
| RF-ITI-03 | HU-29 | Alta |
| RF-ITI-04 | HU-30 | Media |
| RF-ITI-05 | HU-31 | Media |
| RF-ITI-06 | HU-32 | Media |
| RF-ITI-07 | HU-32 | Media |
| RF-ITI-08 | HU-33 | Media |
| RF-ITI-09 | HU-33 | Media |
| RF-ITI-10 | HU-34 | Media |
| RF-ITI-11 | HU-34 | Media |
| RF-ITI-12 | HU-35 | Alta |
| RF-ITI-13 | HU-35 | Alta |
| RF-PRO-01 | HU-36 | Alta |
| RF-PRO-02 | HU-36 | Alta |
| RF-PRO-03 | HU-36 | Alta |
| RF-PRO-04 | HU-37 | Alta |
| RF-PRO-05 | HU-37 | Alta |
| RF-PRO-06 | HU-37 | Alta |
| RF-PRO-07 | HU-38 | Media |
| RF-PRO-08 | HU-38 | Media |
| RF-PRO-09 | HU-39 | Media |
| RF-PRO-10 | HU-39 | Media |
| RF-PRO-11 | HU-40 | Media |
| RF-PRO-12 | HU-40 | Media |
| RF-CON-01 | HU-41 | Alta |
| RF-CON-02 | HU-41 | Alta |
| RF-CON-03 | HU-41 | Alta |
| RF-CON-04 | HU-42 | Media |
| RF-CON-05 | HU-42 | Media |
| RF-CON-06 | HU-43 | Media |
| RF-CON-07 | HU-43 | Media |
| RF-CON-08 | HU-43 | Media |
| RF-CON-09 | HU-44 | Baja |
| RF-TRA-01 | HU-45 | Alta |
| RF-TRA-02 | HU-45 | Alta |
| RF-TRA-03 | HU-45 | Alta |
| RF-TRA-04 | HU-46 | Alta |
| RF-TRA-05 | HU-46 | Alta |
| RF-TRA-06 | HU-47 | Alta |
| RF-TRA-07 | HU-47 | Alta |
| RF-TRA-08 | HU-48 | Media |
| RF-TRA-09 | HU-48 | Media |
| RF-TRA-10 | HU-49 | Alta |
| RF-TRA-11 | HU-49 | Alta |
| RF-RES-01 | HU-50 | Alta |
| RF-RES-02 | HU-50 | Alta |
| RF-RES-03 | HU-50 | Alta |
| RF-RES-04 | HU-50 | Alta |
| RF-RES-05 | HU-50 | Alta |
| RF-RES-06 | HU-51 | Alta |
| RF-RES-07 | HU-51 | Alta |
| RF-RES-08 | HU-51 | Alta |
| RF-RES-09 | HU-52 | Alta |
| RF-RES-10 | HU-52 | Alta |
| RF-RES-11 | HU-52 | Alta |
| RF-RES-12 | HU-52 | Alta |
| RF-RES-13 | HU-53 | Media |
| RF-RES-14 | HU-53 | Media |
| RF-RES-15 | HU-53 | Media |
| RF-RES-16 | HU-54 | Media |
| RF-RES-17 | HU-54 | Media |
| RF-NOT-01 | HU-55 | Media |
| RF-NOT-02 | HU-55 | Media |
| RF-NOT-03 | HU-56 | Alta |
| RF-NOT-04 | HU-56 | Alta |
| RF-NOT-05 | HU-57 | Media |
| RF-NOT-06 | HU-57 | Media |
| RF-NOT-07 | HU-58 | Media |
| RF-NOT-08 | HU-58 | Media |
| RF-VEN-01 | HU-59 | Alta |
| RF-VEN-02 | HU-59 | Alta |
| RF-VEN-03 | HU-59 | Alta |
| RF-VEN-04 | HU-60 | Alta |
| RF-VEN-05 | HU-60 | Alta |
| RF-VEN-06 | HU-60 | Alta |
| RF-VEN-07 | HU-61 | Media |
| RF-VEN-08 | HU-61 | Media |
| RF-VEN-09 | HU-62 | Media |
| RF-VEN-10 | HU-62 | Media |
| RF-CRM-01 | HU-63 | Media |
| RF-CRM-02 | HU-64 | Media |
| RF-CRM-03 | HU-64 | Media |
| RF-CRM-04 | HU-65 | Media |
| RF-CRM-05 | HU-66 | Alta |
| RF-CRM-06 | HU-66 | Alta |
| RF-CRM-07 | HU-66 | Alta |
| RF-CRM-08 | HU-66 | Alta |
| RF-CRM-09 | HU-67 | Media |
| RF-CRM-10 | HU-67 | Media |
| RF-CRM-11 | HU-68 | Media |
| RF-CRM-12 | HU-68 | Media |
| RF-DES-01 | HU-69 | Media |
| RF-DES-02 | HU-69 | Media |
| RF-DES-03 | HU-69 | Media |
| RF-DES-04 | HU-70 | Baja |
| RF-DES-05 | HU-70 | Baja |
| RF-DES-06 | HU-70 | Baja |
| RF-DES-07 | HU-71 | Media |
| RF-DES-08 | HU-71 | Media |
| RF-DES-09 | HU-71 | Media |
| RF-DES-10 | HU-72 | Media |
| RF-DES-11 | HU-72 | Media |
| RF-DES-12 | HU-72 | Media |
| RF-DES-13 | HU-73 | Media |
| RF-DES-14 | HU-73 | Media |

## Anexo B. Trazabilidad con la matriz Excel

| Código en la matriz Excel | Historia v2.0 |
|---|---|
| HU_01 | HU-01 |
| HU_02 | HU-02 |
| HU_03 | HU-03 |
| HU_04 | HU-04 |
| HU_05 | HU-05 |
| HU_06 | HU-06 |
| HU_07 | HU-07 |
| HU_08 | HU-08 |
| HU_09 | HU-09 |
| HU_10 | HU-10 |
| HU_11 | HU-06 |
| HU_12 | HU-11 |
| HU_13 | HU-12 |
| HU_14 | HU-13 |
| HU_15 | HU-14 |
| HU_16 | HU-16 |
| HU_17 | HU-17 |
| HU_18 | HU-18 |
| HU_19 | HU-19 |
| HU_20 | HU-16 |
| HU_21 | HU-17 |
| HU_22 | HU-18 |
| HU_23 | HU-19 |
| HU_24 | HU-21 |
| HU_25 | HU-22 |
| HU_26 | HU-23 |
| HU_27 | HU-24 |
| HU_28 | HU-25 |
| HU_29 | HU-26 |
| HU_30 | HU-29 |
| HU_31 | HU-30 |
| HU_32 | HU-31 |
| HU_33 | HU-32 |
| HU_34 | HU-33 |
| HU_35 | HU-34 |
| HU_36 | HU-45 |
| HU_37 | HU-46 |
| HU_38 | HU-47 |
| HU_39 | HU-36 |
| HU_40 | HU-37 |
| HU_41 | HU-38 |
| HU_42 | HU-41 |
| HU_43 | HU-42 |
| HU_44 | HU-43 |
| HU_45 | HU-51, HU-52, HU-72 |
| HU_46 | HU-50 |
| HU_47 | HU-53 |
| SIN-CODIGO-F156 | HU-55, HU-56, HU-57, HU-58 |
| HU_67 | HU-69 |
| HU_68 | HU-70 |
| HU_69 | HU-71 |
| HU_48 | HU-59 |
| HU_49 | HU-60 |
| HU_50 | HU-61 |
| HU_51 | HU-63 |
| HU_52 | HU-64 |
| HU_53 | HU-65 |

**Historias inferidas de la ficha (no estaban en la matriz):** HU-15 Generar el reporte de usuarios, HU-20 Registrarme como cliente, HU-27 Asociar servicios de proveedores al paquete, HU-28 Consultar el catálogo de paquetes, HU-35 Programar las actividades día a día, HU-39 Cambiar el estado de un proveedor, HU-40 Registrar los servicios de un proveedor, HU-44 Recibir alertas de vencimiento de contratos, HU-48 Actualizar o inactivar un transporte, HU-49 Programar el transporte de un paquete, HU-54 Cancelar mi reserva, HU-62 Anular una venta, HU-66 Registrar y actualizar la ficha del cliente, HU-67 Radicar una PQR, HU-68 Responder una PQR, HU-73 Consultar el tablero de indicadores.

## Anexo C. Equivalencias v1.0 → v2.0

Las rúbricas de las evidencias 2 y 3 citan los IDs de la v1.0; esta tabla los ubica en la v2.0.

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

