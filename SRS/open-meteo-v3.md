# Integración de Open-Meteo — prompt para el proyecto real (v3)

> Este archivo sustituye como referencia a `open-meteo-real.md` (v2), que se
> conserva solo como histórico. La v3 incorpora lo aprendido en el repo de test
> y corrige las desviaciones detectadas en el review final.
>
> **Antes de implementar, ejecuta el paso 0. No asumas que la estructura del
> proyecto real es idéntica a la del test.**

---

## 0. Restricción de carpetas y preflight obligatorio

Toda la funcionalidad de Open-Meteo debe vivir **dentro de `BACKEND/open_meteo/`**.

La restricción literal es:

> Dentro de `BACKEND/` solo existirán como carpetas `node_modules/`, `src/` y
> `open_meteo/`.

Preflight:

1. Lista las carpetas de `BACKEND/` antes de mover nada.
2. Se permiten `node_modules/`, `src/`, `test/` y `scripts/`. Si aparece otra
   carpeta, **detente y pregunta**; no elimines ni muevas nada sin confirmación.
3. Mueve `BACKEND/test/` → `BACKEND/open_meteo/tests/` y
   `BACKEND/scripts/` → `BACKEND/open_meteo/scripts/`. Si no existen, créalas
   directamente dentro de `open_meteo/`.
4. No crees ninguna otra carpeta en la raíz de `BACKEND/`.
5. Los archivos sueltos (`package.json`, `package-lock.json`, `.env`,
   `.env.example`) permanecen en `BACKEND/`: la restricción aplica a carpetas.
6. **No crees un `package.json` en la raíz del repositorio.** Si el proyecto
   real ya tuviera uno propio y legítimo, consérvalo, pero no lo uses para este
   backend. Todos los comandos `npm`/`node` se ejecutan **solo desde
   `BACKEND/`**, sin `npm --prefix` ni wrappers en la raíz.

### Alcance permitido dentro de `src/`

`src/` conserva la aplicación existente. Se permiten exactamente estos cambios:

- **Wiring de clima:**
  - montar el router en `src/config/app.js`;
  - añadir `/:id/weather` en `src/routes/PaquetesTuristicosRoutes.js` y
    `src/routes/ItinerariosRoutes.js`, apuntando al controlador de `open_meteo`.
- **Compatibilidad CRUD de paquetes (decisión v3):** para no romper el backend
  original se pueden modificar únicamente:
  - `src/models/PaquetesTuristicos.js`;
  - `src/services/PaquetesTuristicosServices.js`;
  - `src/controllers/PaquetesTuristicosController.js`;
  - `src/config/agencia_viajes.sql`.

Estos cambios son de **persistencia/compatibilidad**, no lógica climática. Queda
prohibido crear en `src/` validación climática, caché, normalización, cliente
HTTP ni manejo de estados del proveedor.

Estructura objetivo:

```text
BACKEND/
├── node_modules/
├── src/                         # aplicación existente + compatibilidad CRUD
├── .env
├── .env.example
├── package.json
├── package-lock.json
└── open_meteo/
    ├── services/
    ├── controllers/
    ├── routes/
    ├── utils/
    ├── migrations/
    ├── tests/
    ├── scripts/
    └── README.md
```

Todos los `require` relativos se ajustan a esta ubicación.

---

## 1. Descubrimiento y alineación arquitectónica

Antes de escribir código, inspecciona el repositorio real e identifica:

- Lenguaje, runtime y framework: CommonJS, Express 5, MVC con
  `controllers/services/models/routes`, `mysql2/promise`, `dotenv`, `cors`,
  `morgan`.
- Cliente HTTP: `fetch` nativo de Node. **No** añadir `axios`, `node-fetch` ni
  librerías pesadas.
- Configuración: `src/config/env.js` con `dotenv`.
- Base de datos: `src/config/database.js` con pool de `mysql2`. Sin ORM. Sin
  Redis instalado.
- Test runner: `node:test` + `node:assert/strict`. Sin Jest ni Supertest.
- Logging: `console`/`morgan`; silenciar `morgan` cuando `NODE_ENV=test`.
- Migraciones y datos semilla existentes en `src/config/`.

Documenta en el `README` raíz la versión de Node usada y fija
`"engines": { "node": ">=24" }` en `BACKEND/package.json`. Node 24 cambió el
comportamiento de `node --test <directorio>`, por eso se usa el glob
`*.test.js`.

Comandos permitidos, siempre desde `BACKEND/`:

```bash
cd BACKEND
npm start
npm run dev
npm test
npm run lint
```

---

## 2. Modelo de datos y horizonte de viaje

### 2.1 Fuente canónica: tabla `destinos`

Crear/verificar `destinos` con, como mínimo:

- `id_destino` (PK),
- `nombre`, `pais` (si aplica),
- `latitud DECIMAL(9,6) NULL`,
- `longitud DECIMAL(9,6) NULL`,
- `zona_horaria VARCHAR(64) NOT NULL DEFAULT 'auto'`.

Restricciones en base de datos:

- `latitud BETWEEN -90 AND 90`,
- `longitud BETWEEN -180 AND 180`,
- `zona_horaria` debe ser `'auto'` o un identificador con formato de zona IANA.
  En SQL se añade un `CHECK` de formato; la validación IANA real se hace en la
  aplicación con `Intl.DateTimeFormat`.

Añadir `id_destino INT UNSIGNED NULL` en `paquetes_turisticos` con FK a
`destinos`.

**No eliminar** `latitud`, `longitud` ni `zona_horaria` de
`paquetes_turisticos`. Se declaran legacy/deprecadas, pero se conservan porque
el CRUD original y la migración 001 las usan.

Orden de resolución de coordenadas para el clima:

1. destino referenciado por `paquete.id_destino`;
2. columnas legacy del paquete;
3. si tampoco hay coordenadas válidas: `400 DESTINO_SIN_COORDENADAS`.

Precedencia de zona horaria (decisión v3):

```text
query.timezone → destino.zonaHoraria válida → WEATHER_DEFAULT_TIMEZONE
```

Si la zona del destino/paquete es inválida, el resolver devuelve `null`
internamente; **no se fuerza `'auto'`**. La validación final aplica el valor
por defecto configurado.

CRUD de paquetes:

- sigue aceptando `latitud`, `longitud` y `zonaHoraria` exactamente como hoy;
- acepta opcionalmente `idDestino`;
- cuando se envía `idDestino`, sincroniza las columnas legacy con los valores
  del destino;
- `toJSON()` incluye `idDestino`, `latitud`, `longitud` y `zonaHoraria`
  (decisión v3: cambio aditivo, compatible hacia atrás);
- la validación de límites se aplica también en persistencia.

Itinerarios:

- resuelven coordenadas desde su paquete → destino, o desde legacy si aplica;
- si hay varias paradas con destino propio, cada parada se envía como par
  adicional de coordenadas.

### 2.2 Migración y datos existentes

- Si `src/config/migrations/001_add_weather_coordinates.sql` existe, **no
  moverlo ni reescribirlo**.
- Si no existe (caso del repo de test), la migración 002 debe añadir de forma
  aditiva las columnas legacy que falten (decisión v3).
- Añadir `open_meteo/migrations/002_create_destinos_weather.sql`, idempotente,
  que:
  1. cree `destinos`;
  2. añada `id_destino` + FK en `paquetes_turisticos` si faltan;
  3. añada `latitud`, `longitud` y `zona_horaria` si faltan;
  4. rellene `destinos` desde las columnas legacy existentes;
  5. asigne `id_destino` a esos paquetes.
- Incluir `open_meteo/migrations/rollback_002_create_destinos_weather.sql`,
  que elimina `id_destino` y `destinos` pero **conserva las columnas legacy**.
- Actualizar `src/config/agencia_viajes.sql` de forma aditiva: `destinos`
  antes que paquetes, `id_destino` nullable, destinos semilla antes que
  paquetes, `id_destino` rellenado en los INSERT, sin borrar columnas legacy.
- **El agente no ejecuta la migración contra la BD real** (decisión v3). Solo
  entrega los scripts y el checklist: backup, comprobación de versión de
  MySQL/MariaDB y prueba previa en entorno de prueba quedan a cargo del
  operador.

### 2.3 Horizonte de pronóstico

- Ventana máxima: **16 días**, con `forecast_days` o `start_date`/`end_date`
  en formato `YYYY-MM-DD`.
- `forecastDays` debe ser entero entre **1 y 16**. Fuera de ese rango:
  **400 de validación** (decisión v3). El recorte `partial` se aplica a rangos
  de fechas, no a un `forecastDays` inválido.
- Fechas dentro de la ventana: pronóstico normal.
- Rango parcialmente fuera: recortar al horizonte máximo y devolver
  `status: "partial"` con `notice`.
- Reserva totalmente fuera: **no llamar a Open-Meteo**; devolver `200` con
  `status: "unavailable"`, `notice` y
  `forecastAvailability.recommendedCheckDate`.
- En paquetes/itinerarios, los parámetros de query `startDate`, `endDate` o
  `forecastDays` **prevalecen** sobre las fechas guardadas del recurso
  (decisión v3). Si no se envían, se usan las del recurso.
- Climatología histórica / promedios estacionales: fuera de alcance.
- Nota: los paquetes semilla tienen fechas en 2027. Obtener `unavailable` con
  esos datos es correcto; para ver `available`, usa `/api/weather` con fechas
  cercanas, `forecastDays`, o actualiza las fechas semilla.

---

## 3. Cliente HTTP y servicio desacoplado

Crear en `BACKEND/open_meteo/services/`:

| Archivo | Responsabilidad |
|---|---|
| `OpenMeteoClient.js` | URL de `/v1/forecast`, timeout, reintentos, errores HTTP. |
| `WeatherService.js` | validación → caché → cliente → normalización → fallback. |
| `WeatherCache.js` | caché con TTL y recuperación de entradas vencidas. |
| `WeatherError.js` | error tipado con `code`, `httpStatus`, `retriable`, `retryAfterMs`. |
| `WeatherNormalizer.js` | payload crudo → DTO de la agencia. |
| `DestinosService.js` | resolución destino → legacy → error 400. |
| `index.js` | export público del módulo. |

Requisitos del cliente:

- `OPEN_METEO_BASE_URL`, por defecto
  `https://api.open-meteo.com/v1/forecast`. Sin API key.
- Timeout configurable con `AbortController`.
- Reintentos configurables con backoff exponencial y `Retry-After`, con tope
  `OPEN_METEO_MAX_RETRY_WAIT_MS`.
- Errores explícitos:
  - `429` → `LIMITE_TASA`;
  - `5xx` → `ERROR_UPSTREAM` reintentable;
  - otros `4xx` → `SOLICITUD_RECHAZADA` no reintentable;
  - timeout → `TIMEOUT`;
  - red → `RED`;
  - JSON inválido/vacío/`error:true` → `RESPUESTA_INVALIDA` /
    `SOLICITUD_RECHAZADA`.
- Una o varias coordenadas: número, texto, arreglo o listas separadas por
  coma, p. ej. `latitude=10.391,4.637&longitude=-75.479,-75.570`.
- Variables `daily` exactas:
  `temperature_2m_max`, `temperature_2m_min`,
  `precipitation_probability_max`, `precipitation_sum`,
  `wind_speed_10m_max`, `weather_code`.
- Unidades: `celsius`, `kmh`, `mm`. Se envía `timezone`.
- Solo `daily`; las horarias quedan fuera de alcance.

---

## 4. Caché, rate limit y resiliencia

- Clave estable:
  `weather|v1|<latitudes>|<longitudes>|<timezone>|<startDate>|<endDate>`.
- Precisión configurable de coordenadas en la clave
  (`WEATHER_CACHE_COORDINATE_PRECISION`, 4 por defecto).
- TTL `WEATHER_CACHE_TTL_MS` (2 h) y stale máximo `WEATHER_STALE_MAX_MS` (6 h).
  Pasado el stale, una entrada vencida no se sirve como `fallback`.
- Interfaz: `obtener`, `obtenerEntrada`, `obtenerExpirado`, `guardar`,
  `eliminar`, `limpiar`.
- Caché en memoria por defecto (decisión v3). Documentar que no se comparte
  entre instancias y que, antes de escalar a varios procesos, debe
  implementarse la misma interfaz con Redis. `WeatherService` no debe cambiar.
- `WEATHER_MAX_LOCATIONS` (20 por defecto).
- Contrato HTTP ante fallo externo: **200 siempre**, con
  `{ success: true, message, data }` y `data.status` en
  `available | partial | fallback | unavailable`.
- `data.error` incluye `code`, `message` y `httpStatus`. `data.notice` va en
  español.
- `data.attribution` debe aparecer en **todas las respuestas**, incluidas
  `400`, `404` y `500` (decisión v3).
- Validación interna → `400`. Recurso inexistente → `404`. Paquete/itinerario
  sin coordenadas válidas → `400 DESTINO_SIN_COORDENADAS` (decisión v3).
- El clima nunca debe romper cotizaciones/reservas con un `503`.

---

## 5. Normalización, endpoints y DTO

- `open_meteo/utils/weatherCodes.js`: mapa WMO → descripción en español,
  categoría, nivel de aviso y nota operativa. Devuelve copias, nunca el objeto
  interno.
- `open_meteo/utils/coordenadas.js`: validación `-90/90`, `-180/180`, zona
  IANA/`auto`, redondeo y formato ISO. Reutilizar helpers de fechas.
- Cada día del DTO incluye:
  `date`, `temperatureMax`, `temperatureMin`,
  `precipitationProbabilityMax`, `precipitationSum`, `windSpeedMax`,
  `weatherCode`, `condition`, `advisory`, `travelNote`,
  `outdoorActivityRecommended`.
- Los días solicitados se alinean con los devueltos; si falta un día, se
  conserva con valores `null`.

Endpoints:

| Método | Ruta |
|---|---|
| `GET` | `/api/weather` |
| `GET` | `/api/paquetes-turisticos/:id/weather` |
| `GET` | `/api/itinerarios/:id/weather` |

Query params: `latitude`, `longitude`, `timezone`, `startDate`, `endDate`,
`forecastDays`, `refresh`.

Códigos: `400` validación, `404` recurso inexistente, `200` resto de casos,
incluida la degradación.

Respuesta: una sola coordenada → `data.daily[]` y `data.locations[]`; varias →
`data.locations[]` y `data.daily: null`.

Atribución en toda respuesta:

```json
{
  "provider": "Open-Meteo",
  "url": "https://open-meteo.com/",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "notice": "Datos meteorológicos proporcionados por Open-Meteo (CC BY 4.0)."
}
```

---

## 6. Pruebas y verificación sin frontend

Ubicación: `BACKEND/open_meteo/tests/`.

Cubrir como mínimo:

1. Normalización: WMO, alineación de fechas, días sin datos, resumen, avisos
   por viento/temperatura y copias del mapa WMO.
2. Validación: latitud/longitud, listas desiguales, zona horaria, fechas
   incompletas, rango invertido, fechas pasadas, `forecastDays` fuera de
   `1..16`, exceso de ubicaciones.
3. Caché: miss, hit, TTL, stale, precisión de la clave, `refresh`, evicción.
4. Cliente: URL, varias coordenadas, reintentos `5xx`, `Retry-After` en `429`,
   agotamiento de reintentos, `4xx` sin reintento, `AbortController`, red,
   JSON inválido y `error:true` con HTTP 200.
5. Servicio: `available`, `partial` por rango recortado, `unavailable` lejano,
   `fallback` con caché vencida dentro de stale, `unavailable` sin caché,
   múltiples coordenadas y `refresh`.
6. Integración HTTP con `app.listen(0)`, BD y `global.fetch` simulados:
   `400`, `404`, `200`, y degradación ante `500`, `429`, timeout y red.
7. Compatibilidad: legacy sin `id_destino`, prevalencia del destino, zona
   inválida que cae al default configurado, y sin coordenadas → `400`.
8. **Regresión CRUD obligatoria (decisión v3):** crear, obtener, actualizar y
   eliminar paquetes deben seguir funcionando igual. Verificar además que
   `toJSON()` incluye los cuatro campos nuevos de forma aditiva.
9. **Prueba de humo real obligatoria (decisión v3):** `npm test` siempre debe
   realizar una llamada real a Open-Meteo. Ya no se controla con
   `OPEN_METEO_LIVE`. La CI debe permitir HTTPS saliente. La prueba valida
   sobre HTTP 200, `{ success: true }`, `data.attribution.provider` y que
   `data.status` esté en los cuatro valores permitidos; tolera `unavailable`
   si el proveedor está caído, pero falla si la petición no puede completarse.

Comandos de verificación, siempre desde `BACKEND/`:

```bash
cd BACKEND
npm test        # node --test --test-concurrency=1 open_meteo/tests/*.test.js
npm run lint    # node open_meteo/scripts/verificar-sintaxis.js
npm start       # arranque manual
```

No hay typecheck ni build: no pedir `tsc` ni `npm run build`.

---

## 7. Documentación y variables de entorno

Documentar en el `README` raíz, al final del archivo, en la sección
«Módulo Open-Meteo — Clima para la agencia de viajes»:

- endpoints y query params, incluida la precedencia de la query sobre fechas
  del recurso;
- tabla de estados;
- atribución también en errores;
- precedencia de zona horaria;
- `forecastDays` estricto `1..16`;
- caché en memoria y migración futura a Redis;
- comandos de migración/rollback, con la advertencia de no ejecutarla
  automáticamente;
- prueba de humo real obligatoria;
- ejemplos `curl`: coordenada simple, múltiples, rango, `refresh`, paquete,
  itinerario, validación `400` y reserva lejana;
- atribución CC BY 4.0.

Variables y defaults:

| Variable | Default |
|---|---|
| `OPEN_METEO_BASE_URL` | `https://api.open-meteo.com/v1/forecast` |
| `OPEN_METEO_TIMEOUT_MS` | `5000` |
| `OPEN_METEO_MAX_RETRIES` | `2` |
| `OPEN_METEO_RETRY_DELAY_MS` | `250` |
| `OPEN_METEO_MAX_RETRY_WAIT_MS` | `5000` |
| `WEATHER_CACHE_TTL_MS` | `7200000` |
| `WEATHER_STALE_MAX_MS` | `21600000` |
| `WEATHER_CACHE_MAX_ENTRIES` | `500` |
| `WEATHER_CACHE_COORDINATE_PRECISION` | `4` |
| `WEATHER_DEFAULT_TIMEZONE` | `auto` |
| `WEATHER_DEFAULT_FORECAST_DAYS` | `7` |
| `WEATHER_MAX_FORECAST_DAYS` | `16` |
| `WEATHER_MAX_LOCATIONS` | `20` |

Actualizar `BACKEND/.env.example` con todas ellas.

---

## 8. Decisiones fijadas en v3

Estas decisiones no se vuelven a discutir al implementar:

1. Toda la API de Open-Meteo vive en `BACKEND/open_meteo/`.
2. `src/` permite wiring + compatibilidad CRUD mínima; no lógica climática.
3. `destinos` es la fuente canónica; las columnas legacy se conservan y se
   exponen en el JSON del CRUD.
4. Si falta la migración 001, la 002 crea lo que falte de forma aditiva.
5. `forecastDays > 16` responde `400`; `partial` viene de rangos de fechas.
6. Zona horaria inválida cae a `WEATHER_DEFAULT_TIMEZONE`, nunca a un `auto`
   hardcodeado.
7. `data.attribution` va en todas las respuestas, incluidos errores.
8. La query prevalece sobre las fechas guardadas en paquetes/itinerarios.
9. Sin coordenadas válidas → `400 DESTINO_SIN_COORDENADAS`.
10. Caché en memoria con interfaz sustituible por Redis; no implementar Redis
    ahora.
11. Fallos del proveedor → HTTP `200` con `fallback`/`unavailable`.
12. El agente no ejecuta migraciones en BD real: entrega scripts + checklist.
13. Tests de regresión CRUD obligatorios.
14. La prueba de humo real es obligatoria en `npm test`/CI.
15. Nombres en español, CommonJS, sin dependencias nuevas.

---

## 9. Checklist antes de aplicar al proyecto original

- [ ] Listar `BACKEND/` y confirmar que no hay carpetas distintas de
      `node_modules`, `src`, `test` y `scripts`.
- [ ] Comprobar si hay `package.json` en la raíz; conservarlo si es legítimo,
      pero no usarlo para este backend.
- [ ] Confirmar existencia o ausencia de
      `src/config/migrations/001_add_weather_coordinates.sql`.
- [ ] Confirmar versión de MySQL/MariaDB (soporte de `CHECK`, FK y
      `information_schema`).
- [ ] Hacer backup de la BD antes de cualquier migración; probar la 002 en un
      entorno de prueba. **No ejecutarla automáticamente.**
- [ ] Verificar que los scripts apuntan a `open_meteo/tests/*.test.js` y
      `open_meteo/scripts/verificar-sintaxis.js`.
- [ ] Verificar que `src/config/app.js` y los routers de paquetes/itinerarios
      importan el controlador desde `open_meteo/controllers/WeatherController.js`.
- [ ] Verificar que el CRUD de paquetes sigue pasando sus tests de regresión.
- [ ] Asegurar que la CI tiene salida HTTPS para la prueba de humo real.
- [ ] Ejecutar `npm test`, `npm run lint` y `npm start` exclusivamente desde
      `BACKEND/`.

Si alguno de estos puntos no se cumple, **no aplicar el prompt tal cual**:
ajustarlo o preguntar primero.
