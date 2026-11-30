# Agencia de Viajes — Backend

API REST para la operación de una agencia de viajes: catálogo de paquetes e
itinerarios, clientes, reservas, ventas, pagos, proveedores, contratos,
notificaciones, PQR y consulta de clima mediante Open-Meteo.

## Descripción general

El proyecto es un backend Node.js/Express que expone una API JSON sobre MySQL.
Cada recurso tiene su propia ruta bajo `/api/<recurso>` y sigue el patrón
controlador → servicio → modelo. La lógica de clima está aislada en
`BACKEND/open_meteo/`; `BACKEND/src/` conserva la aplicación original y solo
recibe el *wiring* de rutas y los ajustes mínimos de compatibilidad del CRUD de
paquetes.

Tecnologías: Node.js >= 24, Express 5, `mysql2/promise`, CommonJS, `dotenv`,
`cors`, `morgan` y `node:test` + `node:assert/strict`. No se añadieron
dependencias para el clima: se usa `fetch` nativo y caché en memoria.

## Requisitos y puesta en marcha

1. Node.js >= 24 y MySQL/MariaDB con soporte de `CHECK`, claves foráneas e
   `information_schema`.
2. Instalar dependencias desde `BACKEND/`: `npm install`.
3. Copiar `BACKEND/.env.example` a `BACKEND/.env` y ajustar los valores.
4. Crear la base de datos con `BACKEND/src/config/agencia_viajes.sql` y aplicar,
   si aún no está, la migración aditiva de clima
   (`BACKEND/open_meteo/migrations/002_create_destinos_weather.sql`). La
   migración **no** se ejecuta automáticamente: haz backup y pruébala primero
   en un entorno de prueba.
5. Arrancar el servidor: `cd BACKEND && npm start`.

## Estructura del repositorio

```text
.
├── README                 # este documento
├── open-meteo-v3.md       # decisiones v3 del módulo de clima
├── SRS/                   # documentación de requisitos
└── BACKEND/
    ├── src/               # API existente: rutas, controladores, servicios y modelos
    ├── open_meteo/        # módulo de clima (documentado al final de este README)
    ├── node_modules/
    ├── .env / .env.example
    ├── package.json
    └── package-lock.json
```

No hay `package.json` en la raíz: todos los comandos npm se ejecutan desde
`BACKEND/`.

## Configuración

Las variables obligatorias de base de datos en `BACKEND/.env` son `DB_HOST`,
`DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`. El puerto HTTP se controla
con `APP_PORT` (3000 por defecto). Las variables de clima (`OPEN_METEO_*` y
`WEATHER_*`) están listadas en `BACKEND/.env.example` y documentadas al final
de este README.

## Comandos

```bash
cd BACKEND
npm start        # servidor
npm run dev      # recarga automática
npm test         # 66 pruebas, incluye prueba de humo real contra Open-Meteo
npm run lint     # verificación de sintaxis
```

`npm test` necesita salida HTTPS hacia `api.open-meteo.com`.

## Formato de respuesta

Las respuestas usan `{ success, message, data }`. Los errores de validación
devuelven `400`; los recursos inexistentes, `404`; y los fallos del proveedor
de clima se degradan a `200` con `data.status` en
`available | partial | fallback | unavailable`, sin romper cotizaciones ni
reservas.

## Clima (Open-Meteo)

La integración de clima vive en `BACKEND/open_meteo/`. La documentación
completa —endpoints, estados, caché, migraciones, variables de entorno y
ejemplos `curl`— está al final de este archivo, en la sección
«Módulo Open-Meteo — Clima para la agencia de viajes».

## Rutas de la API

Cada recurso se monta en `BACKEND/src/config/app.js` bajo el prefijo `/api/<recurso>`.

| Recurso | Ruta base |
|---|---|
| Actividades de itinerario | `/api/actividades-itinerario` |
| Alertas de contrato | `/api/alertas-contrato` |
| Bitácora | `/api/bitacora` |
| Categorías de interés | `/api/categorias-interes` |
| Clientes | `/api/clientes` |
| Configuración de notificaciones | `/api/configuracion-notificaciones` |
| Contratos | `/api/contratos` |
| Encuestas | `/api/encuestas` |
| Envíos de notificación | `/api/envios-notificacion` |
| Informes de desempeño | `/api/informes-desempeno` |
| Informes de envío | `/api/informes-envio` |
| Interacciones | `/api/interacciones` |
| Itinerarios | `/api/itinerarios` |
| Módulos | `/api/modulos` |
| Otrosíes | `/api/otrosies` |
| Pagos | `/api/pagos` |
| Paquetes turísticos | `/api/paquetes-turisticos` |
| Pasajeros | `/api/pasajeros` |
| Permisos | `/api/permisos` |
| Plantillas de notificación | `/api/plantillas-notificacion` |
| PQR | `/api/pqr` |
| Programaciones de transporte | `/api/programaciones-transporte` |
| Proveedores | `/api/proveedores` |
| Reservas | `/api/reservas` |
| Roles | `/api/roles` |
| Servicios de paquete | `/api/servicios-paquete` |
| Servicios de proveedor | `/api/servicios-proveedor` |
| Tokens de recuperación | `/api/tokens-recuperacion` |
| Tokens revocados | `/api/tokens-revocados` |
| Transportes | `/api/transportes` |
| Usuarios | `/api/usuarios` |
| Ventas | `/api/ventas` |
| Clima (Open-Meteo) | `/api/weather` |
| Clima de paquete turístico | `/api/paquetes-turisticos/:id/weather` |
| Clima de itinerario | `/api/itinerarios/:id/weather` |

### Nota sobre `cliente-categorias`

La relación cliente-categoría usa una clave compuesta y no expone `PUT`:

- `POST   /api/cliente-categorias`
- `GET    /api/cliente-categorias`
- `GET    /api/cliente-categorias/:idCliente/:idCategoria`
- `DELETE /api/cliente-categorias/:idCliente/:idCategoria`

## Parámetros requeridos por endpoint

Los cuerpos JSON de la siguiente tabla aplican tanto a `POST` como a `PUT`.
En los endpoints con `:id`, ese valor es obligatorio en la URL. Los `GET` y
`DELETE` no envían cuerpo.

| Recurso | Endpoints | JSON requerido |
|---|---|---|
| Actividades de itinerario | `POST /api/actividades-itinerario`<br>`PUT /api/actividades-itinerario/:id` | `{"idItinerario": 1, "dia": 1, "horaInicio": "09:00:00", "horaFin": "11:00:00", "actividad": "Tour guiado por la ciudad"}` |
| Alertas de contrato | `POST /api/alertas-contrato`<br>`PUT /api/alertas-contrato/:id` | `{"idContrato": 1, "tipo": "por_vencer", "mensaje": "El contrato está próximo a vencer"}` |
| Bitácora | `POST /api/bitacora`<br>`PUT /api/bitacora/:id` | `{"tablaAfectada": "usuarios", "accion": "CREATE"}` |
| Categorías de interés | `POST /api/categorias-interes`<br>`PUT /api/categorias-interes/:id` | `{"nombre": "Caribe de prueba"}` |
| Clientes | `POST /api/clientes`<br>`PUT /api/clientes/:id` | `{"tipoDocumento": "CC", "numeroDocumento": "1020304050", "nombreCompleto": "Juan Pérez", "correo": "juan.perez@ejemplo.com"}` |
| Configuración de notificaciones | `POST /api/configuracion-notificaciones`<br>`PUT /api/configuracion-notificaciones/:id` | `{}` |
| Contratos | `POST /api/contratos`<br>`PUT /api/contratos/:id` | `{"codigo": "CT-2026-001", "idProveedor": 1, "fechaInicio": "2026-01-10", "fechaFin": "2026-12-31", "condiciones": "Condiciones generales del contrato"}` |
| Encuestas | `POST /api/encuestas`<br>`PUT /api/encuestas/:id` | `{"idReserva": 1, "calificacionGeneral": 5}` |
| Envíos de notificación | `POST /api/envios-notificacion`<br>`PUT /api/envios-notificacion/:id` | `{"idPlantilla": 1, "idReserva": 1, "destinatario": "cliente@ejemplo.com", "estado": "exito"}` |
| Informes de desempeño | `POST /api/informes-desempeno`<br>`PUT /api/informes-desempeno/:id` | `{"titulo": "Informe de desempeño mensual", "periodoInicio": "2026-01-01", "periodoFin": "2026-01-31", "metricas": {"reservas":10,"ocupacion":75,"ingresos":5000000}}` |
| Informes de envío | `POST /api/informes-envio`<br>`PUT /api/informes-envio/:id` | `{"idInforme": 1, "correo": "cliente@ejemplo.com", "estado": "exito"}` |
| Interacciones | `POST /api/interacciones`<br>`PUT /api/interacciones/:id` | `{"idCliente": 1, "tipo": "llamada", "descripcion": "Llamada de seguimiento al cliente"}` |
| Itinerarios | `POST /api/itinerarios`<br>`PUT /api/itinerarios/:id` | `{"idPaquete": 1, "nombre": "Itinerario cultural", "tipo": "familiar", "fechaInicio": "2026-02-01", "fechaFin": "2026-02-05", "precioPersona": 250000}` |
| Módulos | `POST /api/modulos`<br>`PUT /api/modulos/:id` | `{"nombre": "Módulo de prueba", "ruta": "/modulo-prueba"}` |
| Otrosíes | `POST /api/otrosies`<br>`PUT /api/otrosies/:id` | `{"idContrato": 1, "numero": 2, "fecha": "2026-01-15", "descripcion": "Ampliación del plazo del contrato"}` |
| Pagos | `POST /api/pagos`<br>`PUT /api/pagos/:id` | `{"idVenta": 1, "metodo": "tarjeta", "valor": 150000, "referencia": "TX-001", "resultado": "aprobado"}` |
| Paquetes turísticos | `POST /api/paquetes-turisticos`<br>`PUT /api/paquetes-turisticos/:id` | `{"nombre": "Paquete Cartagena", "descripcion": "Paquete turístico de 5 días", "destinoPrincipal": "Cartagena", "tipoDestino": "nacional", "precioBase": 500000, "fechaInicio": "2026-03-01", "fechaFin": "2026-03-05", "capacidadMaxima": 20}` |
| Pasajeros | `POST /api/pasajeros`<br>`PUT /api/pasajeros/:id` | `{"idReserva": 1, "nombreCompleto": "Juan Pérez", "tipoDocumento": "CC", "numeroDocumento": "1020304050"}` |
| Permisos | `POST /api/permisos`<br>`PUT /api/permisos/:id` | `{"idRol": 2, "idModulo": 2}` |
| Plantillas de notificación | `POST /api/plantillas-notificacion`<br>`PUT /api/plantillas-notificacion/:id` | `{"tipo": "confirmacion", "asunto": "Confirmación de reserva", "cuerpoHtml": "<p>Su reserva ha sido confirmada.</p>"}` |
| PQR | `POST /api/pqr`<br>`PUT /api/pqr/:id` | `{"radicado": "PQR-2026-001", "idCliente": 1, "tipo": "peticion", "descripcion": "Solicitud de información sobre el paquete"}` |
| Programaciones de transporte | `POST /api/programaciones-transporte`<br>`PUT /api/programaciones-transporte/:id` | `{"idTransporte": 1, "idPaquete": 1, "fechaHoraSalida": "2026-03-01 08:00:00", "puntoEncuentro": "Terminal de transporte", "fechaHoraRegreso": "2026-03-01 18:00:00"}` |
| Proveedores | `POST /api/proveedores`<br>`PUT /api/proveedores/:id` | `{"nombre": "Hotel de Prueba", "nit": "901234567-8", "tipo": "hotel", "telefono": "3001234567", "correo": "contacto@hoteldeprueba.com"}` |
| Reservas | `POST /api/reservas`<br>`PUT /api/reservas/:id` | `{"codigo": "RV-2026-0001", "idCliente": 1, "idPaquete": 1}` |
| Roles | `POST /api/roles`<br>`PUT /api/roles/:id` | `{"nombre": "Administrador de prueba"}` |
| Servicios de paquete | `POST /api/servicios-paquete`<br>`PUT /api/servicios-paquete/:id` | `{"idPaquete": 1, "tipo": "hotel"}` |
| Servicios de proveedor | `POST /api/servicios-proveedor`<br>`PUT /api/servicios-proveedor/:id` | `{"idProveedor": 1, "nombre": "Hotel Caribe", "tipo": "hotel"}` |
| Tokens de recuperación | `POST /api/tokens-recuperacion`<br>`PUT /api/tokens-recuperacion/:id` | `{"idUsuario": 1, "tokenHash": "hash-de-ejemplo", "expiraEn": "2026-01-15 10:00:00"}` |
| Tokens revocados | `POST /api/tokens-revocados`<br>`PUT /api/tokens-revocados/:id` | `{"jti": "jti-de-ejemplo", "expiraEn": "2026-01-15 10:00:00"}` |
| Transportes | `POST /api/transportes`<br>`PUT /api/transportes/:id` | `{"idProveedor": 1, "tipoVehiculo": "bus", "placaOCodigo": "ABC123", "capacidad": 40}` |
| Usuarios | `POST /api/usuarios`<br>`PUT /api/usuarios/:id` | `{"nombreCompleto": "Juan Pérez", "correo": "juan.perez@ejemplo.com", "contrasenaHash": "$2b$10$hashDeEjemplo", "idRol": 1}` |
| Ventas | `POST /api/ventas`<br>`PUT /api/ventas/:id` | `{"idReserva": 1, "monto": 1000000, "saldo": 500000}` |

> **Notas:**
> - `configuracion-notificaciones` no tiene campos obligatorios porque todos sus
>   valores tienen un valor por defecto; se puede enviar `{}`. Además, está
>   pensada para una sola fila, por lo que normalmente se usa `PUT` sobre el
>   registro `1`.
> - En `pagos`, `referencia` es obligatoria cuando el método no es `efectivo`.
> - Los valores únicos (correo, NIT, código, documento, tipo de plantilla, etc.)
>   y las claves foráneas deben estar libres o existir en la base de datos.
>   Ajusta los ejemplos si ya están en uso.

### Parámetros de `cliente-categorias`

| Método | Endpoint | Parámetros |
|---|---|---|
| `POST` | `/api/cliente-categorias` | `{"idCliente": 2, "idCategoria": 2}` |
| `GET` | `/api/cliente-categorias/:idCliente/:idCategoria` | `idCliente` y `idCategoria` en la URL |
| `DELETE` | `/api/cliente-categorias/:idCliente/:idCategoria` | `idCliente` y `idCategoria` en la URL |

---

## Módulo Open-Meteo — Clima para la agencia de viajes

Toda la funcionalidad de clima vive en `BACKEND/open_meteo/`. `src/` solo
conserva el *wiring* de rutas y los cambios mínimos de compatibilidad del CRUD
de paquetes.

- Runtime: **Node.js >= 24** (probado con `v24.22.1`).
- CommonJS, Express 5, `mysql2/promise`, `node:test` + `node:assert/strict`.
- Sin dependencias nuevas: se usa `fetch` nativo y caché en memoria.

### Estructura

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
    │   ├── OpenMeteoClient.js
    │   ├── WeatherService.js
    │   ├── WeatherCache.js
    │   ├── WeatherError.js
    │   ├── WeatherNormalizer.js
    │   ├── DestinosService.js
    │   └── index.js
    ├── controllers/
    │   └── WeatherController.js
    ├── routes/
    │   └── WeatherRoutes.js
    ├── utils/
    │   ├── weatherCodes.js
    │   ├── coordenadas.js
    │   ├── entorno.js
    │   └── atribucion.js
    ├── migrations/
    │   ├── 002_create_destinos_weather.sql
    │   └── rollback_002_create_destinos_weather.sql
    ├── tests/
    └── scripts/
        └── verificar-sintaxis.js
```

### Endpoints

> Este módulo no tiene un README independiente: su documentación está integrada
> al final de este README raíz.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/weather` | Clima por coordenadas. |
| `GET` | `/api/paquetes-turisticos/:id/weather` | Clima del destino del paquete. |
| `GET` | `/api/itinerarios/:id/weather` | Clima del itinerario (paquete/destino y paradas con destino propio). |

#### Query params

`latitude`, `longitude`, `timezone`, `startDate`, `endDate`, `forecastDays`,
`refresh`.

- `latitude`/`longitude` aceptan un número, texto, arreglo o listas separadas
  por coma: `latitude=10.391,4.637&longitude=-75.479,-75.570`.
- `forecastDays` es estricto: entero entre **1 y 16**. Fuera de rango responde
  `400`. El recorte `partial` aplica a rangos de fechas, no a un
  `forecastDays` inválido.
- `startDate`/`endDate` deben enviarse juntos, en formato `AAAA-MM-DD`, no
  pueden ser pasados y `endDate >= startDate`.
- `refresh=true` ignora la caché fresca y fuerza una consulta al proveedor.
- En paquetes e itinerarios, `startDate`, `endDate` o `forecastDays` de la
  query **prevalecen** sobre las fechas guardadas del recurso. Si no se envían,
  se usan las fechas del recurso.

#### Horizonte de pronóstico

- Ventana máxima: **16 días**.
- Rango dentro de la ventana: `available`.
- Rango parcialmente fuera: se recorta al horizonte y se devuelve `partial`
  con `notice`.
- Reserva totalmente fuera: **no se llama a Open-Meteo**; se devuelve `200`
  con `status: "unavailable"`, `notice` y
  `forecastAvailability.recommendedCheckDate`.
- Climatología histórica o promedios estacionales: fuera de alcance.

> Los paquetes semilla tienen fechas en 2027. Con esas fechas es correcto
> obtener `unavailable`. Para ver `available`, consulta `/api/weather` con
> fechas cercanas o `forecastDays`, o actualiza las fechas semilla.

### Estados de `data.status`

| Estado | HTTP | Significado |
|---|---|---|
| `available` | `200` | Pronóstico completo para lo solicitado. |
| `partial` | `200` | Pronóstico recortado al horizonte de 16 días. |
| `fallback` | `200` | El proveedor falló; se sirven datos de caché vencida dentro de la ventana de stale. |
| `unavailable` | `200` | No hay datos: reserva fuera de ventana o proveedor caído sin caché utilizable. |

Los fallos del proveedor **nunca** se convierten en `503`: el contrato es
`200` con `success: true` y `data.status` en `fallback`/`unavailable`. Así el
clima no rompe cotizaciones ni reservas.

### Contrato de respuesta

Éxito y degradación:

```json
{
  "success": true,
  "message": "Pronostico disponible para las fechas solicitadas.",
  "data": {
    "status": "available",
    "notice": "Pronostico disponible para las fechas solicitadas.",
    "attribution": {
      "provider": "Open-Meteo",
      "url": "https://open-meteo.com/",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "notice": "Datos meteorologicos proporcionados por Open-Meteo (CC BY 4.0)."
    },
    "requested": {
      "latitude": 10.391,
      "longitude": -75.479,
      "timezone": null,
      "startDate": "2026-11-29",
      "endDate": "2026-12-05",
      "forecastDays": 7
    },
    "effective": {
      "startDate": "2026-11-29",
      "endDate": "2026-12-05",
      "timezone": "America/Bogota",
      "timezoneSource": "destino",
      "datesSource": "forecastDays"
    },
    "forecastAvailability": {
      "status": "available",
      "motivo": null,
      "requestedStartDate": "2026-11-29",
      "requestedEndDate": "2026-12-05",
      "availableStartDate": "2026-11-29",
      "availableEndDate": "2026-12-14",
      "effectiveStartDate": "2026-11-29",
      "effectiveEndDate": "2026-12-05",
      "recommendedCheckDate": null,
      "daysOutsideWindow": 0
    },
    "locations": [],
    "daily": [],
    "error": null,
    "cache": { "hit": false, "stale": false }
  }
}
```

- Una coordenada: `data.daily[]` tiene los días y `data.locations[]` la
  ubicación.
- Varias coordenadas: `data.locations[]` tiene cada ubicación y
  `data.daily` es `null`.
- Cada día incluye `date`, `temperatureMax`, `temperatureMin`,
  `precipitationProbabilityMax`, `precipitationSum`, `windSpeedMax`,
  `weatherCode`, `condition`, `advisory`, `travelNote`,
  `outdoorActivityRecommended`.
- Si Open-Meteo no devuelve un día solicitado, el día se conserva con valores
  `null`.

Errores de validación / recurso inexistente:

```json
{
  "success": false,
  "message": "El parametro \"latitude\" es obligatorio.",
  "data": {
    "error": {
      "code": "VALIDACION",
      "message": "El parametro \"latitude\" es obligatorio.",
      "httpStatus": 400
    },
    "attribution": {
      "provider": "Open-Meteo",
      "url": "https://open-meteo.com/",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "notice": "Datos meteorologicos proporcionados por Open-Meteo (CC BY 4.0)."
    }
  }
}
```

**La atribución va en todas las respuestas**, incluidas `400`, `404` y `500`.

### Precedencia de coordenadas y zona horaria

Coordenadas:

1. destino referenciado por `paquete.id_destino`;
2. columnas legacy `paquetes_turisticos.latitud/longitud`;
3. si no hay coordenadas válidas: `400 DESTINO_SIN_COORDENADAS`.

Zona horaria:

```text
query.timezone → destino.zona_horaria válida → zona legacy del paquete válida
→ WEATHER_DEFAULT_TIMEZONE
```

Una zona de query inválida responde `400`. Una zona de destino/paquete
inválida se ignora (`null` interno) y se aplica el valor por defecto
configurado; nunca se fuerza `auto` hardcodeado.

### Caché y escalado

- Clave estable:
  `weather|v1|<latitudes>|<longitudes>|<timezone>|<startDate>|<endDate>`.
- Precisión de coordenadas configurable (`WEATHER_CACHE_COORDINATE_PRECISION`,
  `4` por defecto).
- TTL `WEATHER_CACHE_TTL_MS` (2 h) y stale máximo `WEATHER_STALE_MAX_MS` (6 h).
  Pasado el stale, una entrada vencida no se sirve como fallback.
- Interfaz: `obtener`, `obtenerEntrada`, `obtenerExpirado`, `guardar`,
  `eliminar`, `limpiar`.
- **La caché es en memoria y no se comparte entre instancias.** Antes de
  escalar a varios procesos debe implementarse la misma interfaz con Redis.
  `WeatherService` no necesita cambiar.

### Migración y rollback

La migración es **aditiva e idempotente**:

- crea `destinos`;
- agrega `id_destino` + FK en `paquetes_turisticos` si faltan;
- agrega `latitud`, `longitud` y `zona_horaria` si faltan (compatibilidad con
  la migración 001);
- rellena `destinos` desde las columnas legacy;
- asigna `id_destino` a esos paquetes.

> **El agente no ejecuta migraciones contra la base de datos real.** El
> operador debe hacer backup, verificar la versión de MySQL/MariaDB
> (`CHECK`, FK e `information_schema`) y probar primero en un entorno de
> prueba.

Comandos de referencia (ejecutar solo tras el checklist):

```bash
# desde la raíz del repositorio
mysql -u USUARIO -p NOMBRE_BD < BACKEND/open_meteo/migrations/002_create_destinos_weather.sql
mysql -u USUARIO -p NOMBRE_BD < BACKEND/open_meteo/migrations/rollback_002_create_destinos_weather.sql
```

El rollback elimina `id_destino` y `destinos`, pero **conserva** las columnas
legacy `latitud`, `longitud` y `zona_horaria`.

### Prueba de humo real

`npm test` **siempre** realiza una llamada real a Open-Meteo. La CI debe
permitir HTTPS saliente. La prueba:

- falla si la petición directa al proveedor no puede completarse;
- valida HTTP `200`, `{ success: true }`, `data.attribution.provider` y que
  `data.status` esté en `available | partial | fallback | unavailable`;
- tolera `unavailable` si el proveedor está caído.

### Comandos

Siempre desde `BACKEND/`:

```bash
cd BACKEND
npm start
npm run dev
npm test        # node --test --test-concurrency=1 open_meteo/tests/*.test.js
npm run lint    # node open_meteo/scripts/verificar-sintaxis.js
```

No hay typecheck ni build.

### Variables de entorno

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

### Ejemplos `curl`

Coordenada simple:

```bash
curl "http://localhost:3000/api/weather?latitude=10.391&longitude=-75.479&forecastDays=3"
```

Múltiples coordenadas:

```bash
curl "http://localhost:3000/api/weather?latitude=10.391,4.637&longitude=-75.479,-75.570&forecastDays=2"
```

Rango de fechas:

```bash
curl "http://localhost:3000/api/weather?latitude=10.391&longitude=-75.479&startDate=2026-11-29&endDate=2026-12-02&timezone=America/Bogota"
```

Forzar actualización:

```bash
curl "http://localhost:3000/api/weather?latitude=10.391&longitude=-75.479&forecastDays=2&refresh=true"
```

Paquete turístico (la query prevalece sobre las fechas guardadas):

```bash
curl "http://localhost:3000/api/paquetes-turisticos/1/weather?forecastDays=3"
```

Itinerario:

```bash
curl "http://localhost:3000/api/itinerarios/1/weather?forecastDays=2"
```

Validación `400`:

```bash
curl -i "http://localhost:3000/api/weather?latitude=999&longitude=-75.479"
```

Reserva lejana (`200` con `unavailable`):

```bash
curl "http://localhost:3000/api/paquetes-turisticos/1/weather"
```

### Atribución

Datos meteorológicos proporcionados por [Open-Meteo](https://open-meteo.com/),
bajo licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
