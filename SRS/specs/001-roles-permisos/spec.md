# Feature Specification: Roles y permisos

**Feature Branch**: `001-roles-permisos`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.1 · **Historias**: HU-01 – HU-08  
**Input**: "Define los roles del sistema y los módulos a los que cada rol tiene acceso. Es la base del control de acceso de todas las demás características. Actores: Administrador."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Crear un rol (Prioridad: P1) · HU-01

**Como** Administrador, **quiero** crear un rol con nombre, descripción y estado, **para** dar acceso a los diferentes módulos de la aplicación según el tipo de usuario.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite dar acceso a los diferentes módulos de la aplicación según el tipo de usuario.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/roles` y en la pantalla «Configuración › Roles › Nuevo rol», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que ingreso el nombre «Asesor de ventas» (único), una descripción y el estado activo, **cuando** confirmo en el diálogo «¿Desea crear el rol?», **entonces** el sistema crea el rol y lo muestra en el listado.
2. **Dado** que ya existe el rol «Asesor de ventas», **cuando** intento crear otro con el nombre «asesor de ventas», **entonces** el sistema rechaza el registro con «Ya existe un rol con ese nombre» (409).
3. **Dado** que dejo vacío el nombre o supero 80 caracteres, **cuando** intento guardar, **entonces** el sistema muestra el error junto al campo y no envía el formulario.
4. **Dado** que cancelo el diálogo de confirmación, **cuando** se cierra, **entonces** el rol no se crea y el formulario conserva los datos.

### Historia 2 — Editar un rol (Prioridad: P1) · HU-02

**Como** Administrador, **quiero** editar el nombre, la descripción y el estado de un rol, **para** cambiar el acceso que tiene a los distintos módulos.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite cambiar el acceso que tiene a los distintos módulos.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PUT /api/v1/roles/:id` y en la pantalla «Configuración › Roles › Editar», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un rol existente, **cuando** cambio su descripción y confirmo en el diálogo, **entonces** el sistema guarda los cambios y muestra «Rol actualizado».
2. **Dado** que cambio el nombre por uno ya registrado, **cuando** confirmo, **entonces** el sistema rechaza el cambio (409) y conserva el nombre anterior.
3. **Dado** el rol base Administrador, **cuando** intento renombrarlo, **entonces** el sistema lo impide con «Los roles base no se pueden renombrar».

### Historia 3 — Listar y filtrar roles (Prioridad: P2) · HU-03

**Como** Administrador, **quiero** ver la lista de roles registrados, **para** conocer los roles del sistema y su uso.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite conocer los roles del sistema y su uso.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/roles?page&limit&q&estado` y en la pantalla «Configuración › Roles (listado)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que tengo permiso sobre Roles, **cuando** abro Configuración › Roles, **entonces** veo una tabla paginada con nombre, descripción, número de usuarios asignados, estado y acciones.
2. **Dado** el listado, **cuando** escribo «ases» en el filtro, **entonces** solo veo los roles cuyo nombre contiene ese texto; si no hay coincidencias veo «No se encontraron roles».
3. **Dado** un usuario sin permiso sobre Roles, **cuando** intenta abrir el listado, **entonces** el sistema responde 403.

### Historia 4 — Cambiar el estado de un rol (Prioridad: P1) · HU-04

**Como** Administrador, **quiero** activar o inactivar un rol, **para** retirar un rol que ya no se necesita sin perder su historial.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite retirar un rol que ya no se necesita sin perder su historial.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/roles/:id/estado` y en la pantalla «Configuración › Roles (interruptor de estado)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un rol sin usuarios activos, **cuando** lo inactivo y confirmo, **entonces** su estado cambia a inactivo y deja de ofrecerse al crear usuarios.
2. **Dado** un rol con usuarios activos, **cuando** intento inactivarlo, **entonces** el sistema rechaza el cambio con «El rol tiene N usuarios activos» (409).
3. **Dado** que no confirmo el cambio en el diálogo, **cuando** lo cierro, **entonces** el estado no cambia.

### Historia 5 — Ver el detalle de un rol (Prioridad: P2) · HU-05

**Como** Administrador, **quiero** ver toda la información de un rol, **para** consultar sus permisos y usuarios antes de modificarlo.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite consultar sus permisos y usuarios antes de modificarlo.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/roles/:id` y en la pantalla «Configuración › Roles › Detalle», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un rol, **cuando** abro su detalle, **entonces** veo nombre, descripción, fecha de creación, módulos con sus permisos y usuarios asignados.
2. **Dado** que el detalle no se puede cargar (id inexistente o error del servidor), **cuando** lo abro, **entonces** el sistema muestra «No fue posible cargar el rol» con la causa (404 o 500) y un botón Volver.

### Historia 6 — Asignar módulos a un rol (Prioridad: P1) · HU-06

**Como** Administrador, **quiero** asignar módulos a un rol con sus permisos (ver, crear, editar, cambiar estado), **para** definir a qué partes del sistema accede cada rol.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite definir a qué partes del sistema accede cada rol.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/roles/:id/modulos` y en la pantalla «Configuración › Roles › Detalle › Asignar módulos», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el rol «Asesor de ventas», **cuando** le asigno el módulo Reservas con permisos ver y crear, **entonces** el sistema crea el permiso activo y lo muestra en la lista de módulos del rol.
2. **Dado** que el módulo Reservas ya está asignado a ese rol, **cuando** intento asignarlo de nuevo, **entonces** el sistema actualiza sus permisos en lugar de duplicarlo.
3. **Dado** un módulo asignado, **cuando** un usuario con ese rol inicia sesión, **entonces** el menú le muestra el módulo y la API le permite solo las acciones concedidas.

### Historia 7 — Ver los módulos asociados a un rol (Prioridad: P2) · HU-07

**Como** Administrador, **quiero** ver la lista de módulos asociados a un rol, **para** revisar los accesos que tiene asignados.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite revisar los accesos que tiene asignados.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/roles/:id/modulos` y en la pantalla «Configuración › Roles › Detalle › Módulos», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un rol, **cuando** abro la pestaña Módulos, **entonces** veo cada módulo con sus permisos y estado.
2. **Dado** la vista de módulos, **cuando** pulso Volver, **entonces** regreso al detalle del rol o al listado de roles sin perder los filtros.
3. **Dado** un usuario sin permiso sobre Roles, **cuando** intenta consultar los módulos de un rol, **entonces** el sistema responde 403.

### Historia 8 — Retirar un módulo de un rol (Prioridad: P2) · HU-08

**Como** Administrador, **quiero** retirar un módulo asociado a un rol, **para** quitarle el acceso a ese módulo.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite quitarle el acceso a ese módulo.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `DELETE /api/v1/roles/:id/modulos/:idModulo` y en la pantalla «Configuración › Roles › Detalle › Módulos (acción Retirar)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un módulo asociado, **cuando** pulso Retirar y confirmo «¿Está seguro de retirar el módulo Reservas del rol Asesor?», **entonces** el sistema elimina la asociación y actualiza la lista.
2. **Dado** que es el único módulo del rol activo, **cuando** intento retirarlo, **entonces** el sistema lo impide con «El rol debe tener al menos un módulo» (409).
3. **Dado** el rol Administrador, **cuando** intento retirarle el módulo Roles o Usuarios, **entonces** el sistema lo impide.

### Casos límite (Edge Cases)

- Se retira el último módulo de un rol activo: el sistema lo impide y sugiere inactivar el rol.
- Un usuario tiene la sesión abierta cuando se le retira un módulo: la siguiente petición a ese módulo responde 403.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir al Administrador crear roles con nombre (obligatorio, máximo 80 caracteres), descripción (máximo 250) y estado. *(RF-ROL-01 · HU-01)*
- **FR-002**: El sistema DEBE rechazar nombres de rol duplicados sin distinguir mayúsculas ni espacios extremos. *(RF-ROL-02 · HU-01)*
- **FR-003**: El sistema DEBE solicitar confirmación antes de crear el rol. *(RF-ROL-03 · HU-01)*
- **FR-004**: El sistema DEBE permitir editar nombre, descripción y estado de un rol, solicitando confirmación. *(RF-ROL-04 · HU-02)*
- **FR-005**: El sistema DEBE impedir cambiar el nombre de un rol por uno ya registrado o renombrar un rol base. *(RF-ROL-05 · HU-02)*
- **FR-006**: El sistema DEBE listar los roles con nombre, descripción, número de usuarios asignados y estado, con paginación y filtro por nombre y estado. *(RF-ROL-06 · HU-03)*
- **FR-007**: El sistema DEBE restringir el listado de roles a usuarios con permiso sobre el módulo Roles. *(RF-ROL-07 · HU-03)*
- **FR-008**: El sistema DEBE permitir cambiar el estado de un rol entre activo e inactivo solo después de la confirmación del usuario. *(RF-ROL-08 · HU-04)*
- **FR-009**: El sistema DEBE rechazar la inactivación de un rol con usuarios activos o de un rol base. *(RF-ROL-09 · HU-04)*
- **FR-010**: El sistema DEBE mostrar el detalle de un rol con fecha de creación, módulos y permisos asociados y usuarios asignados. *(RF-ROL-10 · HU-05)*
- **FR-011**: El sistema DEBE mostrar un mensaje de error claro cuando el detalle no se pueda cargar. *(RF-ROL-11 · HU-05)*
- **FR-012**: El sistema DEBE permitir asignar a un rol uno o más módulos con permisos de ver, crear, editar y cambiar estado. *(RF-ROL-12 · HU-06)*
- **FR-013**: El sistema DEBE impedir asignaciones duplicadas de un mismo módulo a un rol. *(RF-ROL-13 · HU-06)*
- **FR-014**: El sistema DEBE aplicar los permisos asignados en el menú y en la autorización de la API. *(RF-ROL-14 · HU-06)*
- **FR-015**: El sistema DEBE listar los módulos asociados a un rol con sus permisos y estado. *(RF-ROL-15 · HU-07)*
- **FR-016**: El sistema DEBE permitir regresar desde la vista de módulos al detalle del rol o al listado de roles. *(RF-ROL-16 · HU-07)*
- **FR-017**: El sistema DEBE permitir retirar un módulo de un rol desde el detalle del rol, previa confirmación. *(RF-ROL-17 · HU-08)*
- **FR-018**: El sistema DEBE impedir retirar el último módulo de un rol activo y los módulos Roles y Usuarios del rol Administrador. *(RF-ROL-18 · HU-08)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-SEG-04**: Cada operación debe verificar en el servidor el permiso del rol sobre el módulo y responder 403 cuando no lo tenga.
- **RNF-SEG-07**: El sistema debe registrar en bitácora (usuario, fecha, acción, registro, valores anterior y nuevo) los cambios de roles y permisos, estados de usuarios, contratos, anulaciones de ventas y cancelaciones de reservas.

### Entidades clave (Key Entities)

- **Rol**: Perfil de acceso. Atributos: id_rol, nombre, descripcion, es_base, estado, created_at.
- **Modulo**: Módulo funcional del sistema (catálogo fijo). Atributos: id_modulo, nombre, ruta.
- **Permiso**: Acceso de un rol a un módulo (tabla intermedia). Atributos: id_permiso, id_rol, id_modulo, puede_ver, puede_crear, puede_editar, puede_cambiar_estado, estado_permiso, UNIQUE(id_rol, id_modulo).

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El Administrador crea un rol y le asigna sus módulos en menos de 2 minutos.
- **SC-002**: El 100 % de las peticiones a módulos no asignados responde 403.

## Supuestos (Assumptions)

- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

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

**Pantallas (frontend vanilla):**

- Configuración › Roles › Nuevo rol — HU-01
- Configuración › Roles › Editar — HU-02
- Configuración › Roles (listado) — HU-03
- Configuración › Roles (interruptor de estado) — HU-04
- Configuración › Roles › Detalle — HU-05
- Configuración › Roles › Detalle › Asignar módulos — HU-06
- Configuración › Roles › Detalle › Módulos — HU-07
- Configuración › Roles › Detalle › Módulos (acción Retirar) — HU-08

**Modelo de datos (lógico):**

*Rol*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_rol | INT | PK |
| nombre | VARCHAR(80) | obligatorio, único |
| descripcion | VARCHAR(250) | opcional |
| es_base | BOOLEAN | Administrador y Cliente |
| estado | ENUM('activo','inactivo') | por defecto 'activo' |
| created_at | DATETIME | fecha de creación |

*Modulo*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_modulo | INT | PK |
| nombre | VARCHAR(60) | único (Paquetes, Itinerarios, Proveedores, …) |
| ruta | VARCHAR(60) |  |

*Permiso*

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

**Reglas de negocio:**

- **RN-01**: El sistema arranca con los roles base Administrador y Cliente; el rol Administrador conserva siempre los permisos de roles y usuarios.
- **RN-02**: El nombre del rol es único (sin distinguir mayúsculas) y todo rol activo tiene al menos un módulo asignado.
- **RN-03**: No se puede inactivar un rol con usuarios activos asignados ni un rol base.

**Validaciones de campos por historia:**

- HU-01: nombre (3–80, único); descripcion (≤250); estado (activo | inactivo)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-01 | RF-ROL-01, RF-ROL-02, RF-ROL-03 | HU_01 |
| 2 | HU-02 | RF-ROL-04, RF-ROL-05 | HU_02 |
| 3 | HU-03 | RF-ROL-06, RF-ROL-07 | HU_03 |
| 4 | HU-04 | RF-ROL-08, RF-ROL-09 | HU_04 |
| 5 | HU-05 | RF-ROL-10, RF-ROL-11 | HU_05 |
| 6 | HU-06 | RF-ROL-12, RF-ROL-13, RF-ROL-14 | HU_06, HU_11 |
| 7 | HU-07 | RF-ROL-15, RF-ROL-16 | HU_07 |
| 8 | HU-08 | RF-ROL-17, RF-ROL-18 | HU_08 |

