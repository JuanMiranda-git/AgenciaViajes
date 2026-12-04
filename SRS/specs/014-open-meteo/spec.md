# Feature Specification: Clima con Open-Meteo

**Feature Branch**: `014-open-meteo`  
**Created**: 2026-12-01  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **Referencia**: `open-meteo-v3.md` · **Historias**: HU-CLI-01 – HU-CLI-10  
**Input**: "Integra el clima de Open-Meteo en la API para consultar el pronóstico por coordenadas, por paquete turístico y por itinerario, sin romper cotizaciones ni reservas cuando el proveedor falle."

> Spec de extensión generada a partir del módulo implementado en `BACKEND/open_meteo/` y de las decisiones v3 de `open-meteo-v3.md`. No modifica las historias HU-01 – HU-73 del SRS v2.0; las historias de clima se identifican como HU-CLI para mantener la trazabilidad separada. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Consultar el clima por coordenadas (Prioridad: P1) · HU-CLI-01

**Como** asesor de viajes, **quiero** consultar el pronóstico para una latitud y longitud, **para** evaluar las condiciones de un destino antes de cotizar o reservar.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. Es la operación base del módulo y de ella dependen las consultas de paquetes e itinerarios.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/weather?latitude=10.391&longitude=-75.479&forecastDays=7`, verificando el contrato de respuesta y los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que envío una latitud y longitud válidas sin fechas, **cuando** consulto `/api/weather`, **entonces** recibo `200` con `data.status: "available"` y siete días de pronóstico por defecto.
2. **Dado** que envío `startDate` y `endDate` válidos, **cuando** consulto, **entonces** el pronóstico cubre exactamente ese rango si está dentro del horizonte.
3. **Dado** que envío una latitud fuera de `-90..90` o una longitud fuera de `-180..180`, **cuando** consulto, **entonces** recibo `400` con `data.error.code: "VALIDACION"` y la atribución de Open-Meteo.
4. **Dado** que envío una zona horaria que no es `auto` ni un identificador IANA válido, **cuando** consulto, **entonces** recibo `400` con un mensaje que indique el formato esperado.

### Historia 2 — Consultar el clima de un paquete turístico (Prioridad: P1) · HU-CLI-02

**Como** asesor de viajes, **quiero** consultar el clima del destino de un paquete, **para** mostrar al cliente las condiciones previstas durante el viaje.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. Conecta el clima con el catálogo de paquetes, que es el producto principal de la agencia.

**Prueba independiente (Independent Test)**: Se prueba invocando `GET /api/paquetes-turisticos/:id/weather`, con paquetes que tengan destino, solo columnas legacy y sin coordenadas.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un paquete con `id_destino` y un destino con coordenadas válidas, **cuando** consulto su clima, **entonces** el sistema usa las coordenadas y la zona horaria del destino.
2. **Dado** un paquete legacy con `latitud`, `longitud` y `zona_horaria` pero sin `id_destino`, **cuando** consulto su clima, **entonces** el sistema usa las columnas legacy sin fallar.
3. **Dado** un paquete inexistente, **cuando** consulto su clima, **entonces** recibo `404` con `data.error.code: "NO_ENCONTRADO"` y atribución.
4. **Dado** un paquete sin coordenadas válidas ni destino con coordenadas, **cuando** consulto su clima, **entonces** recibo `400` con `data.error.code: "DESTINO_SIN_COORDENADAS"`.

### Historia 3 — Consultar el clima de un itinerario (Prioridad: P1) · HU-CLI-03

**Como** asesor de viajes, **quiero** consultar el clima de un itinerario, **para** revisar el pronóstico del recorrido y de sus paradas con destino propio.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. Complementa la consulta del paquete cuando el viaje tiene un programa detallado.

**Prueba independiente (Independent Test)**: Se prueba invocando `GET /api/itinerarios/:id/weather` con un itinerario cuyo paquete tiene destino o columnas legacy, y con paradas que tengan destino propio.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un itinerario cuyo paquete tiene destino, **cuando** consulto su clima, **entonces** el sistema resuelve las coordenadas del paquete y luego del destino.
2. **Dado** un itinerario con paradas que tienen destino propio, **cuando** consulto su clima, **entonces** cada parada válida se envía como coordenada adicional y no se duplican paradas iguales.
3. **Dado** un itinerario inexistente, **cuando** consulto su clima, **entonces** recibo `404` con atribución.
4. **Dado** un itinerario sin coordenadas válidas en su paquete ni en su destino, **cuando** consulto su clima, **entonces** recibo `400` con `DESTINO_SIN_COORDENADAS`.

### Historia 4 — Consultar varias ubicaciones en una sola petición (Prioridad: P2) · HU-CLI-04

**Como** asesor de viajes, **quiero** consultar el clima de varias coordenadas a la vez, **para** comparar destinos sin hacer una petición por cada uno.

**Por qué esta prioridad (Why this priority)**: Prioridad Media. Mejora la eficiencia del cotizador y del panel de destinos.

**Prueba independiente (Independent Test)**: Se prueba invocando `GET /api/weather?latitude=10.391,4.637&longitude=-75.479,-75.570`, verificando la estructura de `locations` y el límite de ubicaciones.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** dos o más pares de coordenadas separados por coma, **cuando** consulto, **entonces** recibo `data.locations[]` con una entrada por ubicación y `data.daily: null`.
2. **Dado** una sola coordenada, **cuando** consulto, **entonces** recibo `data.daily[]` con los días y `data.locations[]` con esa única ubicación.
3. **Dado** listas de latitud y longitud con distinta cantidad de elementos, **cuando** consulto, **entonces** recibo `400` con un mensaje que indique que deben tener la misma cantidad.
4. **Dado** más ubicaciones que `WEATHER_MAX_LOCATIONS` (20 por defecto), **cuando** consulto, **entonces** recibo `400` de validación.

### Historia 5 — Gestionar el horizonte de pronóstico (Prioridad: P1) · HU-CLI-05

**Como** asesor de viajes, **quiero** que el sistema controle el horizonte máximo de pronóstico, **para** no prometer clima cuando la fecha del viaje aún está fuera del alcance de Open-Meteo.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. Evita datos falsos o consultas innecesarias al proveedor.

**Prueba independiente (Independent Test)**: Se prueba con `forecastDays` válidos e inválidos, rangos dentro, parcialmente fuera y totalmente fuera del horizonte de 16 días.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un rango dentro de los próximos 16 días, **cuando** consulto, **entonces** recibo `data.status: "available"` con todos los días solicitados.
2. **Dado** un rango que empieza dentro del horizonte y termina después, **cuando** consulto, **entonces** el rango se recorta al día 16, recibo `data.status: "partial"` y un `notice` que explica el recorte.
3. **Dado** un rango totalmente posterior al horizonte, **cuando** consulto, **entonces** no se llama a Open-Meteo y recibo `200` con `data.status: "unavailable"` y `forecastAvailability.recommendedCheckDate`.
4. **Dado** `forecastDays` igual a `0`, `17`, decimal o texto no numérico, **cuando** consulto, **entonces** recibo `400`; el recorte `partial` no aplica a `forecastDays` inválidos.
5. **Dado** un paquete o itinerario con fechas guardadas, **cuando** envío `startDate`, `endDate` o `forecastDays` en la query, **entonces** la query prevalece sobre las fechas del recurso.

### Historia 6 — Reutilizar la caché y forzar actualización (Prioridad: P2) · HU-CLI-06

**Como** operador del sistema, **quiero** reutilizar pronósticos recientes y poder forzar una actualización, **para** reducir llamadas al proveedor sin quedar atado a datos viejos.

**Por qué esta prioridad (Why this priority)**: Prioridad Media. Protege la cuota del proveedor y mejora los tiempos de respuesta.

**Prueba independiente (Independent Test)**: Se prueba con dos consultas iguales, con entradas vencidas dentro y fuera de la ventana de stale, con `refresh=true` y con la precisión de coordenadas de la clave.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un pronóstico guardado y vigente, **cuando** repito la misma consulta, **entonces** se sirve desde caché con `data.cache.hit: true` y no se llama al proveedor.
2. **Dado** una entrada vencida pero dentro de `WEATHER_STALE_MAX_MS`, **cuando** el proveedor falla, **entonces** recibo `data.status: "fallback"` con `data.cache.stale: true`.
3. **Dado** una entrada vencida más allá del stale máximo, **cuando** el proveedor falla, **entonces** no se sirve como fallback y recibo `unavailable`.
4. **Dado** `refresh=true`, **cuando** existe una entrada fresca, **entonces** se ignora y se consulta al proveedor; si el proveedor falla, se puede usar la entrada vencida dentro del stale.

### Historia 7 — Degradar sin romper cotizaciones ni reservas (Prioridad: P1) · HU-CLI-07

**Como** asesor de viajes, **quiero** que una falla del proveedor de clima no rompa la operación, **para** poder seguir cotizando y reservando aunque el clima no esté disponible.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. El clima es información complementaria; nunca debe bloquear el flujo comercial.

**Prueba independiente (Independent Test)**: Se prueba simulando `500`, `429`, timeout y error de red del proveedor, verificando que la API responde `200` con `fallback` o `unavailable`.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que Open-Meteo responde `500`, **cuando** consulto el clima, **entonces** recibo `200` con `data.status: "unavailable"` o `"fallback"` y `data.error` con el detalle.
2. **Dado** que Open-Meteo responde `429`, **cuando** consulto, **entonces** el cliente respeta `Retry-After` hasta el tope configurado y luego degrada sin devolver `503`.
3. **Dado** que la petición excede el timeout o falla la red, **cuando** consulto, **entonces** recibo `200` degradado con `data.error.code: "TIMEOUT"` o `"RED"`.
4. **Dado** cualquier respuesta degradada, **cuando** la recibo, **entonces** incluye `data.attribution` y `data.notice` en español.

### Historia 8 — Interpretar códigos WMO y avisos operativos (Prioridad: P1) · HU-CLI-08

**Como** asesor de viajes, **quiero** que los códigos del proveedor se traduzcan a condiciones y recomendaciones claras, **para** explicar el clima al cliente sin conocer los códigos WMO.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. Sin normalización, el dato crudo no es útil para la agencia.

**Prueba independiente (Independent Test)**: Se prueba con códigos WMO conocidos y desconocidos, días sin datos, resumen con viento/temperatura/lluvia y modificación del objeto devuelto.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un código WMO conocido, **cuando** se normaliza, **entonces** el día incluye `condition`, `category`, `advisory`, `travelNote` y `outdoorActivityRecommended` en español.
2. **Dado** un código WMO desconocido, **cuando** se normaliza, **entonces** se usa la condición de respaldo sin romper la respuesta.
3. **Dado** un día solicitado que no viene en el payload, **cuando** se normaliza, **entonces** se conserva con valores `null` para no desalinear las fechas.
4. **Dado** un resumen con viento, temperatura o precipitación en umbrales de aviso, **cuando** se calcula, **entonces** se agregan avisos de nivel `precaucion` o `alto` según corresponda.
5. **Dado** el mapa WMO interno, **cuando** un consumidor modifica el objeto devuelto, **entonces** el mapa original no cambia porque se entregan copias.

### Historia 9 — Mantener la compatibilidad del CRUD de paquetes (Prioridad: P1) · HU-CLI-09

**Como** administrador, **quiero** que el CRUD de paquetes siga funcionando y acepte opcionalmente un destino, **para** incorporar el clima sin romper la aplicación existente.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta. El módulo de clima no puede degradar el CRUD que ya usan los demás specs.

**Prueba independiente (Independent Test)**: Se ejecutan las pruebas de regresión del CRUD: crear, obtener, actualizar, eliminar, `toJSON()`, sincronización de `idDestino` y validación de límites.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un paquete con `latitud`, `longitud` y `zonaHoraria` legacy, **cuando** lo creo o actualizo, **entonces** el CRUD sigue aceptando esos campos como antes.
2. **Dado** un `idDestino` válido, **cuando** creo o actualizo un paquete, **entonces** las columnas legacy se sincronizan con los valores del destino.
3. **Dado** un paquete existente, **cuando** lo consulto, **entonces** `toJSON()` incluye `idDestino`, `latitud`, `longitud` y `zonaHoraria` de forma aditiva.
4. **Dado** una latitud o longitud fuera de rango, **cuando** intento persistir el paquete, **entonces** la validación lo rechaza.

### Historia 10 — Operar la migración y cumplir la atribución (Prioridad: P2) · HU-CLI-10

**Como** operador de base de datos, **quiero** una migración idempotente y reversible para destinos y coordenadas, **para** habilitar el clima sin perder las columnas legacy ni ejecutar cambios automáticos.

**Por qué esta prioridad (Why this priority)**: Prioridad Media. Es necesaria para entornos existentes, pero no bloquea la consulta cuando el esquema ya está actualizado.

**Prueba independiente (Independent Test)**: Se revisan los scripts `002_create_destinos_weather.sql` y `rollback_002_create_destinos_weather.sql`, y se verifica que la atribución aparezca en respuestas exitosas y de error.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un esquema sin `destinos`, **cuando** se aplica la migración 002, **entonces** se crea la tabla, se agregan columnas y FK si faltan, se rellenan destinos y se asignan a los paquetes.
2. **Dado** un esquema que ya tiene parte de los cambios, **cuando** se aplica la migración 002 de nuevo, **entonces** no falla porque es idempotente.
3. **Dado** un rollback, **cuando** se aplica, **entonces** se eliminan `id_destino` y `destinos` pero se conservan las columnas legacy.
4. **Dado** cualquier respuesta del módulo, incluida `400`, `404` o `500`, **cuando** se inspecciona, **entonces** incluye la atribución CC BY 4.0 de Open-Meteo.

### Casos límite (Edge Cases)

- Coordenadas exactamente en los límites `-90`, `90`, `-180` y `180`: se aceptan.
- Latitud o longitud vacía, `null`, texto no numérico o `NaN`: `400` de validación.
- Listas de coordenadas con longitudes distintas: `400` antes de llamar al proveedor.
- Zona horaria de query inválida: `400`; zona horaria de destino o paquete inválida: se ignora y se aplica `WEATHER_DEFAULT_TIMEZONE`.
- `startDate` sin `endDate`, o viceversa: `400`.
- Fechas con formato inválido, fechas inexistentes o rango invertido: `400`.
- `startDate` en el pasado enviado por query: `400`; fechas de un recurso ya pasadas: `unavailable`, no `400`.
- Rango que termina exactamente el día 16: `available`; un día después: `partial` recortado.
- Reserva totalmente fuera del horizonte: no se llama a Open-Meteo y se devuelve `recommendedCheckDate`.
- Paquete con destino cuyas coordenadas son inválidas: se intenta la columna legacy del paquete.
- Paquete sin `destinos` en el esquema: `DestinosService` usa la consulta legacy sin romper la petición.
- Itinerario con paradas repetidas: se deduplican por coordenada redondeada.
- Entrada de caché vencida justo en el límite del stale: no se sirve como fallback.
- `429` sin cabecera `Retry-After`: se usa backoff exponencial con el tope configurado.
- Respuesta del proveedor con `error: true` y HTTP `200`: se trata como `SOLICITUD_RECHAZADA`.
- Respuesta vacía, JSON inválido o lista vacía de ubicaciones: `RESPUESTA_INVALIDA` y degradación `200`.
- El proveedor devuelve menos días de los solicitados: los días faltantes quedan con valores `null`.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-CLI-001**: El sistema DEBE exponer `GET /api/weather`, `GET /api/paquetes-turisticos/:id/weather` y `GET /api/itinerarios/:id/weather`. *(HU-CLI-01, HU-CLI-02, HU-CLI-03)*
- **FR-CLI-002**: `GET /api/weather` DEBE exigir `latitude` y `longitude`; si faltan, responde `400`. *(HU-CLI-01)*
- **FR-CLI-003**: El sistema DEBE aceptar coordenadas como número, texto, arreglo o listas separadas por coma. *(HU-CLI-04)*
- **FR-CLI-004**: El sistema DEBE rechazar listas de latitud y longitud con distinta cantidad de elementos y más de `WEATHER_MAX_LOCATIONS` ubicaciones. *(HU-CLI-04)*
- **FR-CLI-005**: El sistema DEBE validar latitud entre `-90` y `90`, y longitud entre `-180` y `180`, con límites inclusivos. *(HU-CLI-01)*
- **FR-CLI-006**: El sistema DEBE aceptar `timezone` como `auto` o identificador IANA; una zona inválida en query responde `400`. *(HU-CLI-01)*
- **FR-CLI-007**: El sistema DEBE exigir `startDate` y `endDate` juntos, en formato `AAAA-MM-DD`, con fecha real, no pasada y `endDate >= startDate`. *(HU-CLI-05)*
- **FR-CLI-008**: El sistema DEBE validar `forecastDays` como entero entre `1` y `WEATHER_MAX_FORECAST_DAYS` (16 por defecto); fuera de rango responde `400`. *(HU-CLI-05)*
- **FR-CLI-009**: La precedencia de fechas DEBE ser: `startDate`/`endDate` de query, luego `forecastDays` de query, luego fechas del recurso, luego el valor por defecto configurado. *(HU-CLI-05)*
- **FR-CLI-010**: El sistema DEBE resolver la zona horaria en este orden: query, destino, paquete/recurso y `WEATHER_DEFAULT_TIMEZONE`; una zona inválida de recurso no se fuerza a `auto`. *(HU-CLI-05)*
- **FR-CLI-011**: La resolución de coordenadas de un paquete DEBE seguir: destino referenciado, columnas legacy del paquete y, si no hay coordenadas válidas, `400 DESTINO_SIN_COORDENADAS`. *(HU-CLI-02)*
- **FR-CLI-012**: La resolución de un itinerario DEBE usar su paquete/destino o las columnas legacy y agregar las paradas con destino propio, deduplicadas por coordenada. *(HU-CLI-03)*
- **FR-CLI-013**: Un paquete o itinerario inexistente DEBE responder `404 NO_ENCONTRADO` con atribución. *(HU-CLI-02, HU-CLI-03)*
- **FR-CLI-014**: El sistema DEBE calcular una ventana máxima de 16 días y devolver `available` cuando todo el rango está dentro. *(HU-CLI-05)*
- **FR-CLI-015**: Un rango parcialmente fuera del horizonte DEBE recortarse y devolver `partial` con `notice` y fechas efectivas. *(HU-CLI-05)*
- **FR-CLI-016**: Un rango totalmente fuera del horizonte DEBE devolver `200 unavailable`, sin llamar al proveedor, con `forecastAvailability.recommendedCheckDate` cuando sea futuro. *(HU-CLI-05)*
- **FR-CLI-017**: Fechas de recurso ya pasadas DEBEN devolver `unavailable` con un aviso de que no hay pronóstico disponible. *(HU-CLI-05)*
- **FR-CLI-018**: La respuesta exitosa DEBE incluir `status`, `notice`, `attribution`, `requested`, `effective`, `forecastAvailability`, `locations`, `daily`, `error` y `cache`. *(HU-CLI-01, HU-CLI-08)*
- **FR-CLI-019**: Con una sola coordenada, `data.daily` DEBE contener los días y `data.locations` la ubicación; con varias, `data.daily` DEBE ser `null` y `data.locations` contener cada ubicación. *(HU-CLI-04)*
- **FR-CLI-020**: Cada día DEBE incluir `date`, `temperatureMax`, `temperatureMin`, `precipitationProbabilityMax`, `precipitationSum`, `windSpeedMax`, `weatherCode`, `condition`, `category`, `advisory`, `travelNote` y `outdoorActivityRecommended`. *(HU-CLI-08)*
- **FR-CLI-021**: El sistema DEBE alinear los días solicitados con los devueltos y conservar con `null` los días sin datos. *(HU-CLI-08)*
- **FR-CLI-022**: El sistema DEBE traducir los códigos WMO a descripción, categoría, nivel de aviso, nota operativa y recomendación de actividad al aire libre, devolviendo copias del mapa. *(HU-CLI-08)*
- **FR-CLI-023**: El sistema DEBE calcular un resumen por ubicación y avisos operativos por viento, temperatura y precipitación según los umbrales definidos. *(HU-CLI-08)*
- **FR-CLI-024**: La atribución de Open-Meteo (CC BY 4.0) DEBE aparecer en todas las respuestas, incluidas `400`, `404` y `500`. *(HU-CLI-10)*
- **FR-CLI-025**: Las respuestas exitosas DEBEN usar `200` con `{ success: true, message, data }`. *(HU-CLI-01)*
- **FR-CLI-026**: Los errores de validación DEBEN responder `400` con `{ success: false, message, data: { error, attribution } }`. *(HU-CLI-01)*
- **FR-CLI-027**: Los recursos inexistentes DEBEN responder `404` con el mismo sobre de error y atribución. *(HU-CLI-02, HU-CLI-03)*
- **FR-CLI-028**: Los fallos del proveedor DEBEN degradarse a `200 fallback` o `200 unavailable` con `data.error`, nunca a `5xx`, para no romper cotizaciones ni reservas. *(HU-CLI-07)*
- **FR-CLI-029**: El cliente HTTP DEBE usar `OPEN_METEO_BASE_URL` (`/v1/forecast` por defecto), `fetch` nativo, variables diarias exactas, unidades `celsius`, `kmh` y `mm`, y `timezone`. *(HU-CLI-01)*
- **FR-CLI-030**: El cliente DEBE aplicar timeout con `AbortController`, reintentos con backoff exponencial, `Retry-After` acotado y códigos `LIMITE_TASA`, `ERROR_UPSTREAM`, `SOLICITUD_RECHAZADA`, `TIMEOUT`, `RED` y `RESPUESTA_INVALIDA`. *(HU-CLI-07)*
- **FR-CLI-031**: La caché DEBE usar la clave `weather|v1|<latitudes>|<longitudes>|<timezone>|<startDate>|<endDate>` con precisión configurable, TTL, stale máximo, límite de entradas y evicción. *(HU-CLI-06)*
- **FR-CLI-032**: `refresh=true` DEBE ignorar la caché fresca y forzar la consulta al proveedor, manteniendo la posibilidad de fallback con caché vencida. *(HU-CLI-06)*
- **FR-CLI-033**: La caché DEBE ser en memoria y no compartirse entre instancias; su interfaz (`obtener`, `obtenerEntrada`, `obtenerExpirado`, `guardar`, `eliminar`, `limpiar`) DEBE permitir sustituirla por Redis sin cambiar `WeatherService`. *(HU-CLI-06)*
- **FR-CLI-034**: El modelo DEBE incluir `destinos` con `id_destino`, `nombre`, `pais`, `latitud`, `longitud`, `zona_horaria`, `created_at` y `updated_at`; restricciones de rango y zona horaria. *(HU-CLI-10)*
- **FR-CLI-035**: `paquetes_turisticos` DEBE aceptar `id_destino` con FK a `destinos` y conservar `latitud`, `longitud` y `zona_horaria` como columnas legacy. *(HU-CLI-09, HU-CLI-10)*
- **FR-CLI-036**: La migración 002 DEBE ser aditiva e idempotente: crear `destinos`, agregar columnas y FK, rellenar destinos desde legacy y asignar `id_destino`. *(HU-CLI-10)*
- **FR-CLI-037**: El rollback DEBE eliminar `id_destino` y `destinos`, conservando las columnas legacy; la migración no se ejecuta automáticamente desde la aplicación. *(HU-CLI-10)*
- **FR-CLI-038**: El CRUD de paquetes DEBE aceptar `idDestino`, sincronizar las columnas legacy con el destino, incluir los cuatro campos nuevos en `toJSON()` y validar límites al persistir. *(HU-CLI-09)*
- **FR-CLI-039**: El módulo DEBE declarar y documentar todas las variables de entorno con sus valores por defecto y actualizar `BACKEND/.env.example`. *(HU-CLI-10)*
- **FR-CLI-040**: La documentación del README DEBE describir endpoints, parámetros, estados, atribución, precedencia de zona horaria, horizonte, caché, migración/rollback, prueba de humo y ejemplos `curl`. *(HU-CLI-10)*

### Requerimientos no funcionales aplicables

Aplican los principios de `constitution.md` y los RNF transversales del SRS. En particular:

- **RNF-CLI-01**: Node.js >= 24, CommonJS, `fetch` nativo y sin dependencias nuevas (sin axios, node-fetch, Redis ni ORM).
- **RNF-CLI-02**: El clima DEBE ser tolerante a fallos: timeout, reintentos acotados, caché y degradación `200`; ningún fallo del proveedor debe convertirse en `503` ni bloquear una cotización o reserva.
- **RNF-CLI-03**: Toda entrada DEBE validarse en el servidor y las consultas SQL DEBEN usar parámetros; el módulo no requiere API key y debe respetar la licencia CC BY 4.0.
- **RNF-CLI-04**: La lógica climática DEBE vivir en `BACKEND/open_meteo/`; `src/` solo conserva el wiring de rutas y la compatibilidad mínima del CRUD de paquetes.
- **RNF-CLI-05**: La caché en memoria no se comparte entre procesos; antes de escalar horizontalmente debe existir una implementación equivalente sobre Redis sin cambiar `WeatherService`.
- **RNF-CLI-06**: Los nombres, mensajes y documentación DEBEN estar en español; los errores internos deben registrarse con `console` sin exponer detalles sensibles al cliente.
- **RNF-CLI-07**: La suite DEBE cubrir normalización, validación, caché, cliente, servicio, integración HTTP, compatibilidad, regresión CRUD y humo real; `npm test` DEBE incluir una llamada real a Open-Meteo y la CI debe permitir HTTPS saliente.
- **RNF-CLI-08**: `npm run lint` DEBE verificar la sintaxis de todos los archivos JS del backend sin depender de `tsc` ni de un build.

### Entidades clave (Key Entities)

- **Destino**: Fuente canónica de ubicación. Atributos: `id_destino`, `nombre`, `pais`, `latitud`, `longitud`, `zona_horaria`, `created_at`, `updated_at`.
- **PaqueteTuristico (extensión)**: Producto turístico existente. Atributos nuevos: `id_destino`, `latitud`, `longitud`, `zona_horaria` (los tres últimos legacy, conservados y expuestos).
- **Itinerario / ActividadItinerario**: Programa de viaje y paradas. El itinerario hereda la ubicación de su paquete/destino; una parada puede aportar su propio destino si el esquema lo soporta.
- **PronosticoClima**: DTO de respuesta. Atributos: `status`, `notice`, `attribution`, `requested`, `effective`, `forecastAvailability`, `locations`, `daily`, `error`, `cache`.
- **UbicacionClima**: Ubicación normalizada del pronóstico. Atributos: `latitude`, `longitude`, `timezone`, `timezoneAbbreviation`, `utcOffsetSeconds`, `elevation`, `unidades`, `daily`, `resumen`, `avisos`.
- **DiaClima**: Día normalizado. Atributos: `date`, temperaturas, precipitación, viento, `weatherCode`, `condition`, `category`, `advisory`, `travelNote`, `outdoorActivityRecommended`.
- **EntradaCache**: Entrada de caché. Atributos: `valor`, `creadoEn`, `expiraEn`, `vencida`, `edadMs`.
- **ErrorClima**: Error tipado. Atributos: `code`, `message`, `httpStatus`, `retriable`, `retryAfterMs`, `detalles`.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-CLI-001**: El 100 % de las consultas válidas dentro del horizonte devuelve `available` o `partial` con días alineados a las fechas solicitadas.
- **SC-CLI-002**: El 100 % de los fallos del proveedor (`5xx`, `429`, timeout, red) devuelve `200` con `fallback` o `unavailable`; cero respuestas `5xx` por clima.
- **SC-CLI-003**: El 100 % de las validaciones fallidas devuelve `400` con `data.error` y atribución; el 100 % de los recursos inexistentes devuelve `404` con atribución.
- **SC-CLI-004**: Una consulta repetida dentro del TTL se sirve desde caché sin llamar a Open-Meteo; una entrada vencida solo se usa como fallback dentro de `WEATHER_STALE_MAX_MS`.
- **SC-CLI-005**: Una reserva totalmente fuera del horizonte no genera ninguna llamada a Open-Meteo y devuelve `recommendedCheckDate`.
- **SC-CLI-006**: El CRUD de paquetes mantiene sus operaciones y `toJSON()` incluye `idDestino`, `latitud`, `longitud` y `zonaHoraria`; las pruebas de regresión pasan sin cambios.
- **SC-CLI-007**: `npm test` ejecuta las suites de clima y la prueba de humo real; `npm run lint` verifica la sintaxis de todos los archivos JS.
- **SC-CLI-008**: La documentación del README y `.env.example` permiten configurar y consumir el módulo sin leer el código.

## Supuestos (Assumptions)

- Open-Meteo es público, no requiere API key y ofrece un horizonte de pronóstico de 16 días; si el proveedor cambia ese límite, la configuración `WEATHER_MAX_FORECAST_DAYS` debe ajustarse.
- Node.js 24 o superior está disponible y `fetch` nativo es suficiente; no se agregan dependencias.
- MySQL 8.0.16+ o MariaDB 10.2+ soporta `CHECK`, claves foráneas e `information_schema`.
- El operador ejecuta la migración y el rollback manualmente, con backup y prueba previa; la aplicación no los ejecuta.
- `destinos` es la fuente canónica de coordenadas; las columnas legacy de `paquetes_turisticos` se conservan por compatibilidad.
- Los paquetes semilla con fechas en 2027 pueden devolver `unavailable`; es el comportamiento correcto.
- No se requiere frontend en este spec: el módulo se consume por API y se documenta en el README.
- Los mensajes de usuario son informativos y en español; el clima nunca bloquea una cotización o reserva.

## Fuera de alcance

- Pronóstico horario, climatología histórica, promedios estacionales y proyecciones a más de 16 días.
- Implementación real de Redis, colas, alertas push o notificaciones automáticas de clima.
- Mapas, geocodificación de direcciones y selección de destinos desde interfaz gráfica.
- Autenticación específica del módulo de clima o API key del proveedor.
- Cambios de lógica climática dentro de `BACKEND/src/`.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST** (base `/api`, sobre `{ success, message, data }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/weather` | Clima por coordenadas | HU-CLI-01, HU-CLI-04 |
| GET | `/api/paquetes-turisticos/:id/weather` | Clima del destino del paquete | HU-CLI-02 |
| GET | `/api/itinerarios/:id/weather` | Clima del itinerario y sus paradas | HU-CLI-03 |

**Query params**: `latitude`, `longitude`, `timezone`, `startDate`, `endDate`, `forecastDays`, `refresh`.

**Estados de `data.status`**:

| Estado | HTTP | Significado |
|---|---|---|
| `available` | 200 | Pronóstico completo para lo solicitado. |
| `partial` | 200 | Pronóstico recortado al horizonte máximo. |
| `fallback` | 200 | El proveedor falló; se sirve caché vencida dentro del stale. |
| `unavailable` | 200 | Sin datos por fecha fuera de ventana o proveedor caído sin caché. |

**Modelo de datos (lógico):**

*Destino*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_destino | INT UNSIGNED | PK, autoincremental |
| nombre | VARCHAR(120) | obligatorio |
| pais | VARCHAR(80) | opcional |
| latitud | DECIMAL(9,6) | `-90..90` o `NULL` |
| longitud | DECIMAL(9,6) | `-180..180` o `NULL` |
| zona_horaria | VARCHAR(64) | `auto` o IANA, por defecto `auto` |
| created_at | DATETIME | por defecto ahora |
| updated_at | DATETIME | actualización automática |

*PaqueteTuristico (extensión)*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_destino | INT UNSIGNED | FK → Destino, opcional |
| latitud | DECIMAL(9,6) | legacy, `-90..90` o `NULL` |
| longitud | DECIMAL(9,6) | legacy, `-180..180` o `NULL` |
| zona_horaria | VARCHAR(64) | legacy, por defecto `auto` |

**Reglas de negocio:**

- **RN-CLI-01**: La consulta de clima nunca reemplaza ni elimina las columnas legacy de paquetes.
- **RN-CLI-02**: El destino referenciado prevalece sobre las columnas legacy; si el destino no tiene coordenadas válidas, se usan las del paquete.
- **RN-CLI-03**: La query prevalece sobre las fechas guardadas del recurso.
- **RN-CLI-04**: Una zona horaria inválida de recurso se ignora y se aplica el valor por defecto configurado, nunca `auto` hardcodeado.
- **RN-CLI-05**: Los fallos del proveedor se degradan a `200`; el clima no es un requisito para cotizar o reservar.
- **RN-CLI-06**: La caché en memoria es local al proceso y debe sustituirse por Redis antes de escalar a varias instancias.
- **RN-CLI-07**: La migración es aditiva e idempotente y el rollback conserva las columnas legacy.
- **RN-CLI-08**: La atribución CC BY 4.0 se incluye en toda respuesta, incluso en errores.

**Validaciones de campos:**

- `latitude`: obligatoria, numérica, `-90..90`.
- `longitude`: obligatoria, numérica, `-180..180`.
- `timezone`: `auto` o IANA; inválida en query → `400`.
- `startDate` / `endDate`: juntas, `AAAA-MM-DD`, reales, no pasadas, `endDate >= startDate`.
- `forecastDays`: entero `1..16`; fuera de rango → `400`.
- Ubicaciones: máximo 20 por defecto; listas de igual longitud.
- Paquete/itinerario: `404` si no existe; `400 DESTINO_SIN_COORDENADAS` si no hay coordenadas válidas.

**Variables de entorno y valores por defecto:**

| Variable | Default |
|---|---|
| OPEN_METEO_BASE_URL | `https://api.open-meteo.com/v1/forecast` |
| OPEN_METEO_TIMEOUT_MS | `5000` |
| OPEN_METEO_MAX_RETRIES | `2` |
| OPEN_METEO_RETRY_DELAY_MS | `250` |
| OPEN_METEO_MAX_RETRY_WAIT_MS | `5000` |
| WEATHER_CACHE_TTL_MS | `7200000` |
| WEATHER_STALE_MAX_MS | `21600000` |
| WEATHER_CACHE_MAX_ENTRIES | `500` |
| WEATHER_CACHE_COORDINATE_PRECISION | `4` |
| WEATHER_DEFAULT_TIMEZONE | `auto` |
| WEATHER_DEFAULT_FORECAST_DAYS | `7` |
| WEATHER_MAX_FORECAST_DAYS | `16` |
| WEATHER_MAX_LOCATIONS | `20` |

**Pruebas mínimas:**

| Suite | Cobertura |
|---|---|
| `normalizacion.test.js` | WMO, alineación de fechas, días sin datos, resumen, avisos, copias. |
| `validacion.test.js` | Coordenadas, listas, zona horaria, fechas, `forecastDays`, máximo de ubicaciones. |
| `cache.test.js` | Miss, hit, TTL, stale, precisión, evicción, eliminar/limpiar. |
| `cliente.test.js` | URL, múltiples coordenadas, reintentos, `Retry-After`, 4xx, timeout, red, JSON inválido. |
| `servicio.test.js` | `available`, `partial`, `unavailable`, `fallback`, múltiples ubicaciones, `refresh`, zona horaria. |
| `integracion.test.js` | `400`, `404`, `200` y degradación ante `500`, `429`, timeout y red. |
| `compatibilidad.test.js` | Legacy, destino, zona inválida, sin coordenadas, itinerario y paradas. |
| `crud-regresion.test.js` | CRUD, `toJSON()`, sincronización de `idDestino`, límites. |
| `humo-real.test.js` | Llamada real a Open-Meteo y contrato mínimo. |
| `weatherCodes.test.js` | Códigos conocidos, desconocidos y estructura del mapa. |

## Trazabilidad

| Historia spec | HU | RF | Pruebas |
|---|---|---|---|
| 1 | HU-CLI-01 | RF-CLI-01, RF-CLI-02, RF-CLI-05, RF-CLI-06 | `validacion`, `integracion` |
| 2 | HU-CLI-02 | RF-CLI-03, RF-CLI-11, RF-CLI-13 | `compatibilidad`, `integracion` |
| 3 | HU-CLI-03 | RF-CLI-04, RF-CLI-12, RF-CLI-13 | `compatibilidad`, `integracion` |
| 4 | HU-CLI-04 | RF-CLI-07, RF-CLI-08, RF-CLI-19 | `validacion`, `servicio` |
| 5 | HU-CLI-05 | RF-CLI-09, RF-CLI-10, RF-CLI-14, RF-CLI-15, RF-CLI-16, RF-CLI-17 | `servicio`, `validacion` |
| 6 | HU-CLI-06 | RF-CLI-18, RF-CLI-31, RF-CLI-32, RF-CLI-33 | `cache`, `servicio` |
| 7 | HU-CLI-07 | RF-CLI-28, RF-CLI-29, RF-CLI-30 | `cliente`, `integracion` |
| 8 | HU-CLI-08 | RF-CLI-20, RF-CLI-21, RF-CLI-22, RF-CLI-23 | `normalizacion`, `weatherCodes` |
| 9 | HU-CLI-09 | RF-CLI-35, RF-CLI-38 | `crud-regresion`, `compatibilidad` |
| 10 | HU-CLI-10 | RF-CLI-24, RF-CLI-34, RF-CLI-36, RF-CLI-37, RF-CLI-39, RF-CLI-40 | `integracion`, `humo-real` |
