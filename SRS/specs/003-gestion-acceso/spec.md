# Feature Specification: Gestión de acceso

**Feature Branch**: `003-gestion-acceso`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.3 · **Historias**: HU-16 – HU-20  
**Input**: "Controla el ingreso de administradores y clientes con correo y contraseña, el registro de nuevos clientes y la recuperación de la contraseña por correo. Actores: Administrador, Cliente, Visitante."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Iniciar sesión (Prioridad: P1) · HU-16

**Como** Administrador o Cliente, **quiero** ingresar con mi correo y mi contraseña, **para** acceder a las funciones que me corresponden.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite acceder a las funciones que me corresponden.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/auth/login` y en la pantalla «Inicio de sesión», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que soy un usuario registrado y activo, **cuando** ingreso correo y contraseña correctos, **entonces** el sistema me autentica y me lleva al tablero (Administrador) o a Mis reservas (Cliente).
2. **Dado** un correo no registrado o una contraseña incorrecta, **cuando** confirmo, **entonces** el sistema responde «Correo o contraseña incorrectos» sin indicar cuál falló (401).
3. **Dado** que fallé 5 veces en 15 minutos, **cuando** intento de nuevo, **entonces** el sistema bloquea los intentos de ese correo por 15 minutos (429).
4. **Dado** un usuario inactivo o bloqueado, **cuando** ingresa credenciales correctas, **entonces** el sistema rechaza el acceso indicando que la cuenta no está activa.

### Historia 2 — Cerrar sesión (Prioridad: P1) · HU-17

**Como** Administrador o Cliente, **quiero** cerrar mi sesión, **para** que nadie más use mi cuenta.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite que nadie más use mi cuenta.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/auth/logout` y en la pantalla «Menú de usuario › Cerrar sesión», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que tengo una sesión activa, **cuando** selecciono Cerrar sesión, **entonces** el sistema invalida mi token, elimina la sesión del navegador y me envía a Iniciar sesión.
2. **Dado** que cerré sesión, **cuando** intento usar el token anterior, **entonces** la API responde 401.

### Historia 3 — Solicitar la recuperación de contraseña (Prioridad: P1) · HU-18

**Como** Administrador o Cliente, **quiero** solicitar un enlace para restablecer mi contraseña con mi correo, **para** recuperar el acceso si la olvido.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite recuperar el acceso si la olvido.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/auth/recuperar` y en la pantalla «Recuperar contraseña», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que ingreso mi correo registrado, **cuando** solicito la recuperación, **entonces** el sistema genera un enlace con código de un solo uso válido por 30 minutos y lo envía a mi correo.
2. **Dado** un correo no registrado, **cuando** solicito la recuperación, **entonces** el sistema muestra el mismo mensaje «Si el correo está registrado, recibirá un enlace» sin enviar nada.
3. **Dado** que solicito un nuevo enlace, **cuando** se genera, **entonces** el enlace anterior queda invalidado.

### Historia 4 — Restablecer la contraseña (Prioridad: P1) · HU-19

**Como** Administrador o Cliente, **quiero** definir una nueva contraseña desde el enlace recibido, **para** ingresar nuevamente al aplicativo.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite ingresar nuevamente al aplicativo.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/auth/restablecer` y en la pantalla «Restablecer contraseña», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un enlace vigente, **cuando** ingreso la nueva contraseña y su confirmación iguales y válidas, **entonces** el sistema la actualiza, invalida el enlace y muestra «Contraseña cambiada correctamente».
2. **Dado** que la confirmación no coincide, **cuando** intento guardar, **entonces** el sistema no restablece la contraseña y lo indica junto al campo.
3. **Dado** una contraseña sin carácter especial o de menos de 8 caracteres, **cuando** intento guardar, **entonces** el sistema muestra la política incumplida (422).
4. **Dado** un enlace vencido o usado, **cuando** lo abro, **entonces** el sistema informa que no es válido y ofrece pedir uno nuevo.

### Historia 5 — Registrarme como cliente (Prioridad: P1) · HU-20

**Como** Visitante, **quiero** crear mi cuenta de cliente con mis datos y una contraseña, **para** reservar paquetes directamente en la plataforma.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite reservar paquetes directamente en la plataforma.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/auth/registro` y en la pantalla «Registro de cliente», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que diligencio nombre, tipo y número de documento, correo, celular, contraseña válida y acepto el tratamiento de datos, **cuando** confirmo, **entonces** el sistema crea mi usuario con rol Cliente y mi ficha de cliente, y me deja con la sesión iniciada.
2. **Dado** que el correo ya está registrado, **cuando** confirmo, **entonces** el sistema responde «Ya existe una cuenta con este correo» (409) y ofrece recuperar la contraseña.
3. **Dado** que no acepto la autorización de datos, **cuando** intento confirmar, **entonces** el sistema no crea la cuenta.

### Casos límite (Edge Cases)

- Un cliente pide recuperación con un correo no registrado: la respuesta es idéntica a la de un correo registrado.
- El token JWT vence mientras el cliente llena una reserva: el formulario se conserva en la sesión del navegador y se recupera tras volver a ingresar.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE autenticar a los usuarios con correo y contraseña y entregar un token JWT con su rol y permisos. *(RF-ACC-01 · HU-16)*
- **FR-002**: El sistema DEBE rechazar con un mensaje genérico el ingreso de usuarios no registrados o con contraseña incorrecta. *(RF-ACC-02 · HU-16)*
- **FR-003**: El sistema DEBE bloquear temporalmente un correo tras 5 intentos fallidos en 15 minutos y rechazar cuentas inactivas o bloqueadas. *(RF-ACC-03 · HU-16)*
- **FR-004**: El sistema DEBE dirigir a cada usuario a la página inicial de su rol. *(RF-ACC-04 · HU-16)*
- **FR-005**: El sistema DEBE invalidar el token del usuario al cerrar sesión y redirigirlo a la pantalla de inicio de sesión. *(RF-ACC-05 · HU-17)*
- **FR-006**: El sistema DEBE generar y enviar al correo registrado un enlace de recuperación con código de un solo uso y vigencia de 30 minutos. *(RF-ACC-06 · HU-18)*
- **FR-007**: El sistema DEBE responder con el mismo mensaje exista o no el correo. *(RF-ACC-07 · HU-18)*
- **FR-008**: El sistema DEBE invalidar los enlaces anteriores al generar uno nuevo. *(RF-ACC-08 · HU-18)*
- **FR-009**: El sistema DEBE permitir definir una nueva contraseña con un enlace vigente, exigiendo que la confirmación coincida. *(RF-ACC-09 · HU-19)*
- **FR-010**: El sistema DEBE aplicar la política de complejidad de contraseña (8–50 caracteres, mayúscula, minúscula, número y carácter especial). *(RF-ACC-10 · HU-19)*
- **FR-011**: El sistema DEBE rechazar enlaces vencidos o usados. *(RF-ACC-11 · HU-19)*
- **FR-012**: El sistema DEBE permitir a un visitante registrarse como Cliente con nombre, documento, correo, celular y contraseña. *(RF-ACC-12 · HU-20)*
- **FR-013**: El sistema DEBE crear la ficha de cliente del CRM al registrarse. *(RF-ACC-13 · HU-20)*
- **FR-014**: El sistema DEBE exigir la autorización de tratamiento de datos para crear la cuenta. *(RF-ACC-14 · HU-20)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-SEG-02**: Las contraseñas deben almacenarse con bcrypt (costo 10 o mayor) y nunca devolverse en respuestas ni escribirse en bitácoras.
- **RNF-SEG-03**: Todo endpoint, salvo inicio de sesión, registro, recuperación de contraseña y catálogo público, debe exigir un token JWT válido; el token expira a las 8 horas.
- **RNF-SEG-05**: Tras 5 intentos fallidos de inicio de sesión en 15 minutos para un mismo correo, el sistema debe bloquear nuevos intentos durante 15 minutos.

### Entidades clave (Key Entities)

- **TokenRecuperacion**: Código de restablecimiento de contraseña. Atributos: id_token, id_usuario, token_hash, expira_en, usado.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El 95 % de los inicios de sesión responde en menos de 2 segundos.
- **SC-002**: Un usuario recupera su contraseña sin ayuda en menos de 5 minutos.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 002-gestion-usuarios.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/auth/login` | Iniciar sesión | HU-16 |
| POST | `/api/v1/auth/logout` | Cerrar sesión | HU-17 |
| POST | `/api/v1/auth/recuperar` | Solicitar la recuperación de contraseña | HU-18 |
| POST | `/api/v1/auth/restablecer` | Restablecer la contraseña | HU-19 |
| POST | `/api/v1/auth/registro` | Registrarme como cliente | HU-20 |

**Pantallas (frontend vanilla):**

- Inicio de sesión — HU-16
- Menú de usuario › Cerrar sesión — HU-17
- Recuperar contraseña — HU-18
- Restablecer contraseña — HU-19
- Registro de cliente — HU-20

**Modelo de datos (lógico):**

*TokenRecuperacion*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_token | INT | PK |
| id_usuario | INT | FK |
| token_hash | VARCHAR(255) |  |
| expira_en | DATETIME | creación + 30 min |
| usado | BOOLEAN |  |

**Reglas de negocio:**

- **RN-06**: La contraseña debe tener entre 8 y 50 caracteres con mayúscula, minúscula, número y carácter especial.
- **RN-07**: El enlace de recuperación es de un solo uso y vence a los 30 minutos.

**Validaciones de campos por historia:**

- HU-16: correo (formato válido, ≤100); contraseña (obligatoria)
- HU-20: nombre_completo; tipo_documento (CC, CE, PAS, TI); numero_documento (5–20); correo (único); celular (10 dígitos); contraseña y confirmación (política HU-19)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-16 | RF-ACC-01, RF-ACC-02, RF-ACC-03, RF-ACC-04 | HU_16, HU_20 |
| 2 | HU-17 | RF-ACC-05 | HU_17, HU_21 |
| 3 | HU-18 | RF-ACC-06, RF-ACC-07, RF-ACC-08 | HU_18, HU_22 |
| 4 | HU-19 | RF-ACC-09, RF-ACC-10, RF-ACC-11 | HU_19, HU_23 |
| 5 | HU-20 | RF-ACC-12, RF-ACC-13, RF-ACC-14 | Inferida (ficha) |

