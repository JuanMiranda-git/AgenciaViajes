# Feature Specification: Relación con clientes (CRM)

**Feature Branch**: `012-crm-clientes`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.12 · **Historias**: HU-63 – HU-68  
**Input**: "Registra y gestiona la información de los clientes, sus preferencias, interacciones, clasificación por intereses e historial de reservas, y atiende sus peticiones, quejas y reclamos. Actores: Administrador, Cliente."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Registrar una interacción con un cliente (Prioridad: P2) · HU-63

**Como** Administrador, **quiero** registrar las interacciones con un cliente (llamada, correo, reunión, encuesta, WhatsApp), **para** dar seguimiento a sus preferencias y solicitudes.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite dar seguimiento a sus preferencias y solicitudes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/clientes/:id/interacciones` y en la pantalla «Clientes › Detalle › Nueva interacción», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un cliente, **cuando** registro una llamada con descripción y resultado, **entonces** el sistema la guarda con la fecha y hora automáticas y el usuario que la registró.
2. **Dado** que no selecciono el tipo o la descripción está vacía, **cuando** guardo, **entonces** el sistema lo señala (422).

### Historia 2 — Clasificar a los clientes por intereses (Prioridad: P2) · HU-64

**Como** Administrador, **quiero** asignar categorías de interés a los clientes y filtrarlos por categoría, **para** ofrecer un servicio personalizado y dirigir campañas.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite ofrecer un servicio personalizado y dirigir campañas.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/categorias-interes`, `POST /api/v1/categorias-interes`, `PUT /api/v1/clientes/:id/categorias` y en la pantalla «Clientes (filtro por categoría); Clientes › Detalle › Categorías», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un cliente, **cuando** le asigno las categorías «Caribe» y «Familiar», **entonces** quedan en su ficha.
2. **Dado** clientes clasificados, **cuando** filtro por «Aventura», **entonces** veo solo los clientes con esa categoría y puedo exportar su nombre y correo para una campaña.
3. **Dado** una categoría nueva, **cuando** la creo con un nombre ya existente, **entonces** el sistema responde 409.

### Historia 3 — Consultar el historial completo de un cliente (Prioridad: P2) · HU-65

**Como** Administrador, **quiero** ver en una sola vista las interacciones y las reservas de un cliente, **para** tomar decisiones informadas de atención y fidelización.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite tomar decisiones informadas de atención y fidelización.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/clientes/:id/historial` y en la pantalla «Clientes › Historial», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un cliente, **cuando** abro su historial, **entonces** veo en una sola vista sus datos, categorías, reservas (paquete, fechas, estado, valor), ventas, interacciones, PQR y encuestas, ordenados por fecha.
2. **Dado** un cliente sin reservas, **cuando** abro su historial, **entonces** veo «Sin reservas registradas» y sus interacciones.

### Historia 4 — Registrar y actualizar la ficha del cliente (Prioridad: P1) · HU-66

**Como** Administrador o Cliente, **quiero** registrar y actualizar los datos y preferencias del cliente, **para** conocerlo mejor y atenderlo de forma personalizada.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite conocerlo mejor y atenderlo de forma personalizada.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/clientes`, `GET /api/v1/clientes?q`, `PUT /api/v1/clientes/:id` y en la pantalla «Clientes (listado y nuevo); Portal del cliente › Mi perfil», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un cliente atendido en la oficina sin cuenta, **cuando** el personal registra su documento, nombre, correo, celular y preferencias con su autorización de datos, **entonces** se crea su ficha sin usuario.
2. **Dado** un documento ya registrado, **cuando** se intenta crear otra ficha, **entonces** el sistema responde 409 y ofrece abrir la existente.
3. **Dado** que soy Cliente, **cuando** actualizo mi celular y mis preferencias en Mi perfil, **entonces** se guardan en mi ficha.
4. **Dado** el listado de clientes, **cuando** busco por documento, nombre o correo, **entonces** veo los que coinciden.

### Historia 5 — Radicar una PQR (Prioridad: P2) · HU-67

**Como** Cliente, **quiero** radicar una petición, queja, reclamo o sugerencia, opcionalmente asociada a una reserva, **para** ser atendido aunque la oficina esté cerrada.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite ser atendido aunque la oficina esté cerrada.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/pqr`, `GET /api/v1/clientes/me/pqr` y en la pantalla «Portal del cliente › PQR», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que inicié sesión, **cuando** radico un reclamo asociado a mi reserva con su descripción, **entonces** el sistema le asigna un número de radicado, me lo muestra y me lo envía por correo.
2. **Dado** una descripción vacía o de más de 1000 caracteres, **cuando** radico, **entonces** el sistema lo señala (422).
3. **Dado** mis PQR, **cuando** abro Mis PQR, **entonces** veo radicado, tipo, fecha, estado y respuesta.

### Historia 6 — Responder una PQR (Prioridad: P2) · HU-68

**Como** Administrador, **quiero** gestionar y responder las PQR de los clientes, **para** atenderlas a tiempo y cuidar la reputación de la agencia.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite atenderlas a tiempo y cuidar la reputación de la agencia.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/pqr?estado`, `PATCH /api/v1/pqr/:id/respuesta`, `PATCH /api/v1/pqr/:id/cierre` y en la pantalla «Clientes › PQR (bandeja)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** PQR radicadas, **cuando** abro la bandeja, **entonces** las veo con radicado, cliente, tipo, días transcurridos y estado, resaltando las que superan 10 días.
2. **Dado** una PQR, **cuando** registro la respuesta, **entonces** pasa a respondida, se registra la fecha y el cliente recibe la respuesta por correo.
3. **Dado** una PQR respondida, **cuando** la cierro, **entonces** ya no admite cambios.

### Casos límite (Edge Cases)

- Un cliente atendido por teléfono sin cuenta: el personal crea su ficha sin usuario; si después se registra con el mismo documento, la ficha se vincula.
- Se elimina una categoría de interés con clientes clasificados: el sistema pide confirmación y retira la clasificación.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE registrar interacciones con cliente, tipo, descripción y resultado, asignando automáticamente fecha, hora y usuario. *(RF-CRM-01 · HU-63)*
- **FR-002**: El sistema DEBE permitir crear categorías de interés y asignar una o más a cada cliente. *(RF-CRM-02 · HU-64)*
- **FR-003**: El sistema DEBE filtrar clientes por categoría y exportar el listado para campañas. *(RF-CRM-03 · HU-64)*
- **FR-004**: El sistema DEBE mostrar en una vista el historial del cliente con reservas, ventas, interacciones, PQR y encuestas ordenados por fecha. *(RF-CRM-04 · HU-65)*
- **FR-005**: El sistema DEBE permitir registrar fichas de cliente con documento, nombre, correo, celular, fecha de nacimiento, ciudad, preferencias y autorización de datos, con o sin cuenta de usuario. *(RF-CRM-05 · HU-66)*
- **FR-006**: El sistema DEBE impedir fichas duplicadas por documento y vincular la ficha a la cuenta cuando el cliente se registre. *(RF-CRM-06 · HU-66)*
- **FR-007**: El sistema DEBE permitir al Cliente actualizar sus datos de contacto y preferencias. *(RF-CRM-07 · HU-66)*
- **FR-008**: El sistema DEBE listar y buscar clientes por documento, nombre o correo. *(RF-CRM-08 · HU-66)*
- **FR-009**: El sistema DEBE permitir al Cliente radicar PQR con tipo, descripción y reserva opcional, asignando un número de radicado. *(RF-CRM-09 · HU-67)*
- **FR-010**: El sistema DEBE enviar al cliente el radicado por correo y mostrarle el estado y la respuesta de sus PQR. *(RF-CRM-10 · HU-67)*
- **FR-011**: El sistema DEBE mostrar la bandeja de PQR con días transcurridos y resaltar las que superen 10 días. *(RF-CRM-11 · HU-68)*
- **FR-012**: El sistema DEBE permitir responder una PQR, notificando la respuesta al cliente, y cerrarla. *(RF-CRM-12 · HU-68)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-PRI-01**: Los formularios que capturan datos personales de clientes y pasajeros deben mostrar el aviso de privacidad y exigir la autorización de tratamiento de datos (Ley 1581 de 2012).
- **RNF-PRI-02**: Un Cliente solo puede consultar sus propios datos, reservas, pasajeros, pagos, PQR e informes.

### Entidades clave (Key Entities)

- **Cliente**: Ficha del cliente. Atributos: id_cliente, id_usuario, tipo_documento, numero_documento, nombre_completo, correo, celular, fecha_nacimiento, ciudad, preferencias, acepta_tratamiento_datos.
- **Interaccion**: Contacto con el cliente. Atributos: id_interaccion, id_cliente, tipo, descripcion, resultado, fecha_hora, id_usuario.
- **CategoriaInteres**: Categoría para clasificar clientes. Atributos: id_categoria, nombre.
- **ClienteCategoria**: Clasificación (tabla intermedia). Atributos: id_cliente, id_categoria, PK compuesta.
- **PQR**: Petición, queja o reclamo. Atributos: id_pqr, radicado, id_cliente, tipo, id_reserva, descripcion, estado, respuesta, fecha_radicacion, fecha_respuesta.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El personal ve en una sola vista el historial completo de un cliente en menos de 5 segundos.
- **SC-002**: El 100 % de las PQR tiene radicado y fecha de respuesta registrada.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 002-gestion-usuarios, 009-reservas.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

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

**Pantallas (frontend vanilla):**

- Clientes › Detalle › Nueva interacción — HU-63
- Clientes (filtro por categoría); Clientes › Detalle › Categorías — HU-64
- Clientes › Historial — HU-65
- Clientes (listado y nuevo); Portal del cliente › Mi perfil — HU-66
- Portal del cliente › PQR — HU-67
- Clientes › PQR (bandeja) — HU-68

**Modelo de datos (lógico):**

*Cliente*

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

*Interaccion*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_interaccion | INT | PK |
| id_cliente | INT | FK |
| tipo | ENUM('llamada','correo','reunion','encuesta','whatsapp') |  |
| descripcion | VARCHAR(500) |  |
| resultado | VARCHAR(300) |  |
| fecha_hora | DATETIME | automática |
| id_usuario | INT | FK |

*CategoriaInteres*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_categoria | INT | PK |
| nombre | VARCHAR(60) | único (p. ej. Caribe, Aventura, Familiar) |

*ClienteCategoria*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_cliente | INT | FK |
| id_categoria | INT | FK |
| PK compuesta |  |  |

*PQR*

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

**Reglas de negocio:**

- **RN-25**: Una PQR debe responderse dentro de 15 días hábiles desde su radicación; las que superen 10 días se alertan.

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-63 | RF-CRM-01 | HU_51 |
| 2 | HU-64 | RF-CRM-02, RF-CRM-03 | HU_52 |
| 3 | HU-65 | RF-CRM-04 | HU_53 |
| 4 | HU-66 | RF-CRM-05, RF-CRM-06, RF-CRM-07, RF-CRM-08 | Inferida (ficha) |
| 5 | HU-67 | RF-CRM-09, RF-CRM-10 | Inferida (ficha) |
| 6 | HU-68 | RF-CRM-11, RF-CRM-12 | Inferida (ficha) |

