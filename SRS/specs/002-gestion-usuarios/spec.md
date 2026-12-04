# Feature Specification: Gestión de usuarios

**Feature Branch**: `002-gestion-usuarios`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.2 · **Historias**: HU-09 – HU-15  
**Input**: "Administra las cuentas del personal de la agencia y de los clientes. El correo es el identificador de acceso y no se puede modificar. Actores: Administrador."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Crear usuarios (Prioridad: P1) · HU-09

**Como** Administrador, **quiero** crear usuarios con nombre, correo, contraseña y rol, **para** darles acceso al sistema.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite darles acceso al sistema.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/usuarios` y en la pantalla «Configuración › Usuarios › Nuevo usuario», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que ingreso nombre completo, correo único, contraseña válida y rol activo, **cuando** confirmo, **entonces** el sistema crea el usuario activo y muestra «Usuario creado».
2. **Dado** que el correo ya está registrado, **cuando** intento crear el usuario, **entonces** el sistema responde «El correo ya está registrado» (409).
3. **Dado** que falta un campo obligatorio, **cuando** intento guardar, **entonces** el sistema señala el campo y no crea el usuario (422).
4. **Dado** un usuario sin permiso sobre Usuarios, **cuando** intenta crear un usuario, **entonces** el sistema responde 403.

### Historia 2 — Listar usuarios (Prioridad: P1) · HU-10

**Como** Administrador, **quiero** ver la lista de usuarios con su información principal, **para** administrar sus datos y realizar acciones sobre ellos.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite administrar sus datos y realizar acciones sobre ellos.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/usuarios?page&limit&q&estado&rol` y en la pantalla «Configuración › Usuarios (listado)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que tengo permiso sobre Usuarios, **cuando** abro el listado, **entonces** veo nombre, correo, rol, estado y fecha de creación, paginados de 10 en 10.
2. **Dado** el listado, **cuando** filtro por estado «inactivo» y escribo parte de un correo, **entonces** solo veo los usuarios que cumplen ambos criterios.
3. **Dado** un usuario sin permiso, **cuando** intenta listar usuarios, **entonces** el sistema responde 403.

### Historia 3 — Buscar usuarios (Prioridad: P2) · HU-11

**Como** Administrador, **quiero** buscar un usuario por id, nombre o correo, **para** consultar su información de acuerdo con la necesidad.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite consultar su información de acuerdo con la necesidad.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/usuarios?q` y en la pantalla «Configuración › Usuarios (buscador)», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que ingreso el id 25, **cuando** busco, **entonces** el sistema muestra nombre, correo y estado del usuario 25.
2. **Dado** que ingreso un texto que no coincide con ningún usuario, **cuando** busco, **entonces** el sistema muestra «No se encontraron resultados».

### Historia 4 — Editar un usuario (Prioridad: P2) · HU-12

**Como** Administrador, **quiero** editar el nombre y el rol de un usuario, **para** mantener actualizada su información.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mantener actualizada su información.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PUT /api/v1/usuarios/:id` y en la pantalla «Configuración › Usuarios › Editar», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un usuario, **cuando** cambio su nombre y su rol y confirmo, **entonces** el sistema guarda los cambios y los aplica en su siguiente inicio de sesión.
2. **Dado** el formulario de edición, **cuando** lo abro, **entonces** el correo aparece bloqueado y no se puede modificar; si la petición trae un correo distinto, el sistema responde 422.
3. **Dado** que selecciono un rol inactivo, **cuando** intento guardar, **entonces** el sistema lo rechaza (422).

### Historia 5 — Ver el detalle de un usuario (Prioridad: P2) · HU-13

**Como** Administrador, **quiero** ver los datos específicos de un usuario, **para** revisar su información y actividad.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite revisar su información y actividad.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/usuarios/:id` y en la pantalla «Configuración › Usuarios › Detalle», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un usuario, **cuando** abro su detalle, **entonces** veo nombre, correo, rol, estado, observación, fecha de creación y último acceso, sin la contraseña.
2. **Dado** que el usuario no existe o falla la carga, **cuando** abro el detalle, **entonces** el sistema muestra un mensaje claro con la causa.
3. **Dado** un usuario autenticado sin permiso sobre Usuarios, **cuando** intenta ver el detalle, **entonces** el sistema responde 403.

### Historia 6 — Cambiar el estado de un usuario (Prioridad: P1) · HU-14

**Como** Administrador, **quiero** activar o inactivar un usuario registrando una observación, **para** controlar quién puede ingresar al sistema.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite controlar quién puede ingresar al sistema.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/usuarios/:id/estado` y en la pantalla «Configuración › Usuarios (acción Cambiar estado)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un usuario activo, **cuando** lo inactivo escribiendo la observación «Retiro de la empresa», **entonces** el sistema cambia su estado, guarda la observación y muestra «Estado actualizado correctamente».
2. **Dado** que no escribo la observación, **cuando** intento confirmar, **entonces** el sistema la exige (422).
3. **Dado** que soy el único Administrador activo, **cuando** intento inactivarme, **entonces** el sistema lo impide.

### Historia 7 — Generar el reporte de usuarios (Prioridad: P3) · HU-15

**Como** Administrador, **quiero** generar un reporte de usuarios por rol y estado con su último acceso, **para** revisar la actividad de las cuentas y depurar las que no se usan.

**Por qué esta prioridad (Why this priority)**: Prioridad Baja en el backlog del proyecto. Aporta valor porque permite revisar la actividad de las cuentas y depurar las que no se usan.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/reportes/usuarios?rol&estado&formato` y en la pantalla «Configuración › Usuarios › Reporte», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** usuarios registrados, **cuando** genero el reporte filtrando por rol, **entonces** veo nombre, correo, rol, estado, fecha de creación y último acceso, con totales por estado.
2. **Dado** el reporte, **cuando** lo exporto, **entonces** descargo un archivo CSV o PDF con las mismas columnas.

### Casos límite (Edge Cases)

- Se intenta inactivar al único Administrador activo: el sistema lo impide.
- Búsqueda con un id que no es numérico: el sistema busca por nombre o correo en lugar de fallar.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir al Administrador crear usuarios con nombre completo, correo, contraseña y rol como campos obligatorios. *(RF-USR-01 · HU-09)*
- **FR-002**: El sistema DEBE validar la unicidad del correo y la política de contraseña antes de crear el usuario. *(RF-USR-02 · HU-09)*
- **FR-003**: El sistema DEBE restringir la creación de usuarios a quienes tengan permiso sobre el módulo Usuarios. *(RF-USR-03 · HU-09)*
- **FR-004**: El sistema DEBE listar los usuarios con nombre, correo, rol, estado y fecha de creación, paginados. *(RF-USR-04 · HU-10)*
- **FR-005**: El sistema DEBE permitir filtrar el listado por nombre, correo y estado. *(RF-USR-05 · HU-10)*
- **FR-006**: El sistema DEBE buscar usuarios por id exacto o por coincidencia parcial de nombre o correo y mostrar nombre, correo y estado. *(RF-USR-06 · HU-11)*
- **FR-007**: El sistema DEBE informar «No se encontraron resultados» cuando la búsqueda no tenga coincidencias. *(RF-USR-07 · HU-11)*
- **FR-008**: El sistema DEBE permitir editar el nombre y el rol de un usuario. *(RF-USR-08 · HU-12)*
- **FR-009**: El sistema DEBE impedir la modificación del correo de un usuario. *(RF-USR-09 · HU-12)*
- **FR-010**: El sistema DEBE mostrar el detalle de un usuario sin exponer su contraseña, solo a usuarios con permiso sobre Usuarios. *(RF-USR-10 · HU-13)*
- **FR-011**: El sistema DEBE mostrar un mensaje de error con la causa cuando no pueda cargar el detalle. *(RF-USR-11 · HU-13)*
- **FR-012**: El sistema DEBE permitir cambiar el estado de un usuario entre activo e inactivo con una observación obligatoria de hasta 100 caracteres. *(RF-USR-12 · HU-14)*
- **FR-013**: El sistema DEBE impedir inactivar al único Administrador activo. *(RF-USR-13 · HU-14)*
- **FR-014**: El sistema DEBE mostrar un mensaje de éxito al cambiar el estado. *(RF-USR-14 · HU-14)*
- **FR-015**: El sistema DEBE generar un reporte de usuarios por rol y estado con fecha de creación, último acceso y totales por estado, exportable a CSV y PDF. *(RF-USR-15 · HU-15)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-SEG-02**: Las contraseñas deben almacenarse con bcrypt (costo 10 o mayor) y nunca devolverse en respuestas ni escribirse en bitácoras.
- **RNF-PRI-01**: Los formularios que capturan datos personales de clientes y pasajeros deben mostrar el aviso de privacidad y exigir la autorización de tratamiento de datos (Ley 1581 de 2012).

### Entidades clave (Key Entities)

- **Usuario**: Cuenta de acceso. Atributos: id_usuario, nombre_completo, correo, contrasena_hash, id_rol, estado, observacion, ultimo_acceso, created_at.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El Administrador encuentra cualquier usuario en menos de 10 segundos con la búsqueda.
- **SC-002**: El 100 % de los usuarios inactivos o bloqueados es rechazado al iniciar sesión.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 001-roles-permisos.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/usuarios` | Crear usuarios | HU-09 |
| GET | `/api/v1/usuarios?page&limit&q&estado&rol` | Listar usuarios | HU-10 |
| GET | `/api/v1/usuarios?q` | Buscar usuarios | HU-11 |
| PUT | `/api/v1/usuarios/:id` | Editar un usuario | HU-12 |
| GET | `/api/v1/usuarios/:id` | Ver el detalle de un usuario | HU-13 |
| PATCH | `/api/v1/usuarios/:id/estado` | Cambiar el estado de un usuario | HU-14 |
| GET | `/api/v1/reportes/usuarios?rol&estado&formato` | Generar el reporte de usuarios | HU-15 |

**Pantallas (frontend vanilla):**

- Configuración › Usuarios › Nuevo usuario — HU-09
- Configuración › Usuarios (listado) — HU-10
- Configuración › Usuarios (buscador) — HU-11
- Configuración › Usuarios › Editar — HU-12
- Configuración › Usuarios › Detalle — HU-13
- Configuración › Usuarios (acción Cambiar estado) — HU-14
- Configuración › Usuarios › Reporte — HU-15

**Modelo de datos (lógico):**

*Usuario*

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

**Reglas de negocio:**

- **RN-04**: El correo es único y no se puede modificar después de crear el usuario.
- **RN-05**: Un usuario inactivo o bloqueado no puede iniciar sesión; el cambio de estado exige una observación.

**Validaciones de campos por historia:**

- HU-09: nombre_completo (3–100); correo (formato válido, ≤100, único); contraseña (8–50, mayúscula, minúscula, número y carácter especial); id_rol (activo)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-09 | RF-USR-01, RF-USR-02, RF-USR-03 | HU_09 |
| 2 | HU-10 | RF-USR-04, RF-USR-05 | HU_10 |
| 3 | HU-11 | RF-USR-06, RF-USR-07 | HU_12 |
| 4 | HU-12 | RF-USR-08, RF-USR-09 | HU_13 |
| 5 | HU-13 | RF-USR-10, RF-USR-11 | HU_14 |
| 6 | HU-14 | RF-USR-12, RF-USR-13, RF-USR-14 | HU_15 |
| 7 | HU-15 | RF-USR-15 | Inferida (ficha) |

