# Feature Specification: Medición del desempeño

**Feature Branch**: `013-desempeno`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.13 · **Historias**: HU-69 – HU-73  
**Input**: "Recopila la retroalimentación de los clientes y genera reportes e indicadores sobre paquetes, itinerarios, transporte, reservas y ventas, para decidir precios, promociones y mejoras del servicio. Actores: Administrador, Cliente."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Recopilar la retroalimentación de los viajes (Prioridad: P2) · HU-69

**Como** Administrador, **quiero** enviar encuestas de satisfacción y recibir comentarios de los clientes, **para** evaluar la calidad de la experiencia.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite evaluar la calidad de la experiencia.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/encuestas`, `GET /api/v1/encuestas/pendientes` y en la pantalla «Portal del cliente › Encuesta de satisfacción», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una reserva que pasa a finalizada, **cuando** termina el viaje, **entonces** el cliente recibe un enlace a la encuesta de satisfacción (calificación de 1 a 5 por aspecto y comentario).
2. **Dado** la encuesta, **cuando** el cliente marca «Enviar de forma anónima», **entonces** se guarda sin datos que lo identifiquen.
3. **Dado** una reserva ya calificada, **cuando** el cliente intenta responder otra vez, **entonces** el sistema lo impide.

### Historia 2 — Analizar la retroalimentación (Prioridad: P3) · HU-70

**Como** Administrador, **quiero** analizar los comentarios y calificaciones por paquete, proveedor y aspecto, **para** identificar áreas de mejora y tomar decisiones.

**Por qué esta prioridad (Why this priority)**: Prioridad Baja en el backlog del proyecto. Aporta valor porque permite identificar áreas de mejora y tomar decisiones.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor`, `PATCH /api/v1/encuestas/:id/categoria` y en la pantalla «Desempeño › Retroalimentación», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** encuestas en un periodo, **cuando** abro el análisis, **entonces** veo el promedio por aspecto, por paquete y por proveedor y su evolución mensual en gráficos.
2. **Dado** los comentarios, **cuando** asigno una categoría (p. ej. «puntualidad del transporte»), **entonces** puedo filtrar y contar comentarios por categoría.
3. **Dado** un aspecto con promedio menor a 3, **cuando** consulto, **entonces** el sistema lo resalta como área de mejora.

### Historia 3 — Generar informes personalizados (Prioridad: P2) · HU-71

**Como** Administrador, **quiero** generar informes sobre la ejecución de paquetes, itinerarios y transporte con métricas y recomendaciones, **para** compartirlos con los interesados internos y externos.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite compartirlos con los interesados internos y externos.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/desempeno/informes`, `GET /api/v1/desempeno/informes/:id?formato`, `POST /api/v1/desempeno/informes/:id/envio` y en la pantalla «Desempeño › Informes personalizados», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que elijo el periodo, los paquetes y las métricas (reservas, ocupación de cupos, ingresos, calificación, uso de transporte), **cuando** genero el informe, **entonces** veo las métricas con gráficos y un campo para escribir recomendaciones.
2. **Dado** el informe, **cuando** lo exporto, **entonces** descargo PDF o Excel (la exportación a PowerPoint queda pendiente, TBD-07).
3. **Dado** el informe, **cuando** lo envío a una lista de correos, **entonces** cada destinatario recibe el PDF.

### Historia 4 — Generar reportes de reservas e ingresos (Prioridad: P2) · HU-72

**Como** Administrador, **quiero** generar reportes diarios o semanales de reservas, ingresos y cancelaciones, y por proveedor, **para** seguir la operación y negociar con los proveedores.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite seguir la operación y negociar con los proveedores.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/reportes/reservas?periodo&desde&hasta&formato`, `GET /api/v1/reportes/proveedores?desde&hasta&formato` y en la pantalla «Desempeño › Reportes», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una semana, **cuando** genero el reporte, **entonces** veo reservas confirmadas, ingresos recaudados y cancelaciones por día.
2. **Dado** un periodo, **cuando** genero el reporte por proveedor, **entonces** veo cuántas reservas y pasajeros usaron cada hotel, aerolínea o transportador.
3. **Dado** cualquier reporte, **cuando** lo exporto, **entonces** puedo descargarlo en PDF, Excel o CSV.

### Historia 5 — Consultar el tablero de indicadores (Prioridad: P2) · HU-73

**Como** Administrador, **quiero** ver en un tablero los indicadores clave de la agencia, **para** tomar decisiones sobre precios, promociones y servicio con datos reales.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite tomar decisiones sobre precios, promociones y servicio con datos reales.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/indicadores?periodo` y en la pantalla «Tablero (inicio del Administrador)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que abro el Tablero, **cuando** carga, **entonces** veo reservas del mes, ingresos del mes frente al mes anterior, ocupación de cupos por paquete, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer.
2. **Dado** el tablero, **cuando** cambio el periodo, **entonces** los indicadores se recalculan.
3. **Dado** un periodo sin datos, **cuando** consulto, **entonces** los indicadores muestran 0 sin errores.

### Casos límite (Edge Cases)

- Encuesta anónima: se conserva la reserva para el análisis por paquete pero no se muestra el cliente.
- Periodo sin encuestas: los gráficos muestran «Sin datos».

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE invitar a una encuesta de satisfacción a los clientes de reservas finalizadas, con calificaciones de 1 a 5 por aspecto y comentario. *(RF-DES-01 · HU-69)*
- **FR-002**: El sistema DEBE permitir responder de forma anónima o identificada, una sola vez por reserva. *(RF-DES-02 · HU-69)*
- **FR-003**: El sistema DEBE proteger la confidencialidad de la retroalimentación mostrando los datos del cliente solo cuando no es anónima. *(RF-DES-03 · HU-69)*
- **FR-004**: El sistema DEBE mostrar el promedio de calificaciones por aspecto, paquete y proveedor y su evolución mensual en gráficos. *(RF-DES-04 · HU-70)*
- **FR-005**: El sistema DEBE permitir categorizar los comentarios y filtrarlos por categoría. *(RF-DES-05 · HU-70)*
- **FR-006**: El sistema DEBE resaltar como área de mejora los aspectos con promedio inferior a 3. *(RF-DES-06 · HU-70)*
- **FR-007**: El sistema DEBE generar informes personalizados por periodo y paquetes con métricas seleccionables (reservas, ocupación, ingresos, calificación, uso de transporte) y recomendaciones escritas. *(RF-DES-07 · HU-71)*
- **FR-008**: El sistema DEBE exportar los informes a PDF y Excel. *(RF-DES-08 · HU-71)*
- **FR-009**: El sistema DEBE enviar los informes por correo a los destinatarios indicados. *(RF-DES-09 · HU-71)*
- **FR-010**: El sistema DEBE generar reportes diarios y semanales de reservas confirmadas, ingresos y cancelaciones. *(RF-DES-10 · HU-72)*
- **FR-011**: El sistema DEBE generar el reporte de uso por proveedor (reservas y pasajeros) en un periodo. *(RF-DES-11 · HU-72)*
- **FR-012**: El sistema DEBE exportar los reportes a PDF, Excel y CSV. *(RF-DES-12 · HU-72)*
- **FR-013**: El sistema DEBE mostrar un tablero con reservas, ingresos comparados con el periodo anterior, ocupación de cupos, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer. *(RF-DES-13 · HU-73)*
- **FR-014**: El sistema DEBE recalcular los indicadores según el periodo seleccionado. *(RF-DES-14 · HU-73)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-PRI-03**: La retroalimentación marcada como anónima no debe almacenar ni mostrar datos que identifiquen al cliente.

### Entidades clave (Key Entities)

- **Encuesta**: Retroalimentación de un viaje. Atributos: id_encuesta, id_reserva, id_cliente, anonima, calificacion_general, calificacion_transporte, calificacion_alojamiento, calificacion_itinerario, comentario, categoria, fecha.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El 100 % de las reservas finalizadas recibe la invitación a la encuesta.
- **SC-002**: El Administrador genera y envía un informe personalizado en menos de 3 minutos.

## Supuestos (Assumptions)

- La exportación a PowerPoint pedida en la matriz se reemplaza por PDF y Excel hasta que el Product Owner decida (TBD-07).
- Se implementa después de (o junto con) las specs: 009-reservas, 011-ventas-pagos.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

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

**Pantallas (frontend vanilla):**

- Portal del cliente › Encuesta de satisfacción — HU-69
- Desempeño › Retroalimentación — HU-70
- Desempeño › Informes personalizados — HU-71
- Desempeño › Reportes — HU-72
- Tablero (inicio del Administrador) — HU-73

**Modelo de datos (lógico):**

*Encuesta*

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

**Reglas de negocio:**

- **RN-26**: Solo se pueden calificar reservas finalizadas, una vez por reserva.

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-69 | RF-DES-01, RF-DES-02, RF-DES-03 | HU_67 |
| 2 | HU-70 | RF-DES-04, RF-DES-05, RF-DES-06 | HU_68 |
| 3 | HU-71 | RF-DES-07, RF-DES-08, RF-DES-09 | HU_69 |
| 4 | HU-72 | RF-DES-10, RF-DES-11, RF-DES-12 | HU_45 |
| 5 | HU-73 | RF-DES-13, RF-DES-14 | Inferida (ficha) |

