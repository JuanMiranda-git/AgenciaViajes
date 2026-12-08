# Tours Out Here: guía del proyecto

Esta guía explica cómo instalar el proyecto, ejecutarlo y usar la aplicación web. También reúne toda la referencia técnica: la API del backend endpoint por endpoint, el módulo de clima (Open-Meteo) y la forma en que el frontend consume cada endpoint y en qué pantalla.

La visión general del proyecto (qué es, tecnologías, módulos, estructura del repositorio y sistema de diseño) está en el `README.md` de la raíz.

---

## Contenido

1. [Requisitos](#1-requisitos)
2. [Instalación por primera vez](#2-instalación-por-primera-vez)
3. [Ejecutar la aplicación web](#3-ejecutar-la-aplicación-web): cuatro formas
4. [Usar la aplicación web](#4-usar-la-aplicación-web)
5. [Referencia de la API del backend](#5-referencia-de-la-api-del-backend)
6. [Módulo Open-Meteo](#6-módulo-open-meteo)
7. [Consumo de la API desde el frontend](#7-consumo-de-la-api-desde-el-frontend)
8. [Verificaciones y pruebas](#8-verificaciones-y-pruebas)
9. [Solución de problemas](#9-solución-de-problemas)
10. [Limitaciones conocidas y desviaciones del plan](#10-limitaciones-conocidas-y-desviaciones-del-plan)

---

## 1. Requisitos

| Herramienta | Versión | Para qué se necesita |
|---|---|---|
| Node.js | 24 o superior | El backend (`node --version`) |
| MySQL o MariaDB | Con soporte de restricciones `CHECK`, claves foráneas e `information_schema` | La base de datos |
| Un navegador moderno | Chrome, Edge, Firefox, Brave, Safari | La aplicación web (usa módulos ES) |
| Python 3 | Cualquier 3.x | Opcional, solo para la opción C |
| VS Code + **Live Server** o **Five Server** | Última versión | Opcional, solo para la opción B |

---

## 2. Instalación por primera vez

### 2.1 Base de datos

Ejecuta los tres scripts en este orden (desde un cliente MySQL, MySQL Workbench o la línea de comandos):

```bash
mysql -u root -p < Parametrizacion/agencia_viajes.sql   # 1. esquema: base de datos agencia_viajes y sus tablas
mysql -u root -p agencia_viajes < Parametrizacion/admin.sql   # 2. usuario de la aplicación AV_manager con permisos CRUD
mysql -u root -p agencia_viajes < Parametrizacion/seed.sql    # 3. datos de ejemplo: roles, módulos, permisos, usuarios demo, paquetes
```

El seed crea tres roles (`Administrador`, `Cliente`, `Agente de viajes`), un usuario demo por rol (`admin@tourmanager.com`, `agente@tourmanager.com`, `cliente@tourmanager.com`) y tres paquetes (Cartagena, Salento, San Andrés). La contraseña demo no está escrita en los scripts; pídela a quien mantiene el proyecto. Siempre puedes crear una cuenta de cliente desde la página de registro de la aplicación web.

El esquema también está en `BACKEND/src/config/agencia_viajes.sql`. Aplica, si aún no está, la migración aditiva de clima (`BACKEND/open_meteo/migrations/002_create_destinos_weather.sql`). La migración **no** se ejecuta automáticamente: haz backup y pruébala primero en un entorno de prueba (detalles en la sección 6, «Migración y rollback»).

### 2.2 Backend

```bash
cd BACKEND
npm install
cp .env.example .env        # luego edita .env
```

No hay `package.json` en la raíz: todos los comandos npm se ejecutan desde `BACKEND/`.

Las variables obligatorias de base de datos en `BACKEND/.env` son `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`. El puerto HTTP se controla con `APP_PORT` (3000 por defecto). Las variables de clima (`OPEN_METEO_*` y `WEATHER_*`) están listadas en `BACKEND/.env.example`, tienen valores por defecto que funcionan y se documentan en la sección 6, «Variables de entorno».

Valores mínimos de `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=AV_manager          # o el usuario MySQL que prefieras
DB_PASSWORD=your_password
DB_NAME=agencia_viajes
APP_PORT=3000
NODE_ENV=development
JWT_SECRET=a_long_random_secret
JWT_EXPIRA_EN=8h
```

#### Variables de entorno relevantes (`BACKEND/.env`)

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=agencia_viajes

# Servidor
APP_PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=clave_secreta_muy_larga_y_segura
JWT_EXPIRA_EN=8h

# Seguridad
BCRYPT_COST=10
LOCKOUT_MAX_INTENTOS=5
LOCKOUT_BLOQUEO_MINUTOS=15

# Open-Meteo (documentado en la sección 6, «Módulo Open-Meteo»)
OPEN_METEO_BASE_URL=https://api.open-meteo.com/v1/forecast
WEATHER_CACHE_TTL_MS=7200000
```

### 2.3 Frontend

El frontend no necesita instalación. Su única configuración está en `FRONTEND/HTML/JavaScript_Fetch/core/config.js`: URLs base de la API, rutas por rol, tiempos de espera y tamaños de página.

| Ajuste | Valor por defecto | Significado |
|---|---|---|
| `API_BASE_URL` | El mismo origen cuando la página se sirve en el puerto 3000; si no, `http://localhost:3000/api/v1` | API principal |
| `WEATHER_BASE_URL` | La misma regla, terminando en `/api/weather` | API de clima |
| `ROLE_ROUTES` | Un panel por rol | A dónde llega cada rol después de iniciar sesión |
| `REQUEST_TIMEOUT_MS` | `15000` | Tiempo de espera de las peticiones |
| `PAGE_LIMITS` | `dashboard: 20`, `catalogo: 12`, `consola: 50` | Filas por página |

Si el backend corre en otro host o puerto, cambia `BACKEND_PORT` o `BACKEND_ORIGIN` en ese archivo.

---

## 3. Ejecutar la aplicación web

El backend debe estar en ejecución en todos los casos, porque todos los datos (paquetes, clima, inicio de sesión, paneles) salen de él. Con MySQL ya en marcha:

```bash
cd BACKEND
npm start        # servidor (equivale a: node src/index.js)
npm run dev      # desarrollo, recarga automática al cambiar archivos
npm test         # 66 pruebas, incluye prueba de humo real contra Open-Meteo
npm run lint     # verificación de sintaxis
```

`npm test` necesita salida HTTPS hacia `api.open-meteo.com`.

Deberías ver `Conexion a la base de datos establecida.` y `Servidor escuchando en http://localhost:3000`. Si la base de datos no responde, el servidor se detiene con un error.

### Por qué importa la raíz web

Cada página enlaza sus archivos desde la raíz web: `/CSS/...`, `/HTML/...`, `/img/...`, `/fonts/...`. Esas rutas solo se resuelven cuando **la carpeta `FRONTEND` es la raíz del servidor web**. Si abres `index.html` directamente desde el disco (`file://`), o sirves todo el repositorio como raíz (por ejemplo, VS Code Live Server abierto sobre el repositorio), el navegador busca `/CSS/...` en el lugar equivocado y **la página aparece sin estilos**. Todas las opciones siguientes hacen de `FRONTEND` la raíz web.

### Opción A: el backend sirve todo (recomendada)

No hay que iniciar nada más. Con `npm start` en ejecución, abre:

> **http://localhost:3000/**

El backend sirve la API bajo `/api/...` (`/api/v1` y `/api/weather`) y la carpeta `FRONTEND` para cualquier otra ruta, así que páginas, estilos y API comparten una misma dirección (un solo origen).

### Opción B: VS Code Live Server o Five Server

Mantén el backend en ejecución (`npm start`) en una terminal. Luego haz de `FRONTEND` la raíz del servidor de una de estas dos formas.

**B.1 Abrir la carpeta.** Abre la propia carpeta `FRONTEND` en VS Code (Archivo › Abrir carpeta… › `FRONTEND`), haz clic derecho en `index.html` y elige **Open with Live Server** (u **Open with Five Server**).

**B.2 Mantener abierto todo el repositorio y fijar la raíz.**

- **Live Server.** Crea `.vscode/settings.json` en la raíz del repositorio:

  ```json
  {
    "liveServer.settings.root": "/FRONTEND"
  }
  ```

  Luego haz clic en **Go Live** en la barra de estado.

- **Five Server.** Crea `fiveserver.config.js` en la raíz del repositorio:

  ```js
  module.exports = {
    root: 'FRONTEND',
  };
  ```

  Luego haz clic en **Go Live** en la barra de estado. Si Five Server ignora el archivo, usa B.1.

Abre la dirección que muestra la extensión, normalmente:

> **http://127.0.0.1:5500/**

Las páginas detectan que no están en el puerto 3000 y llaman a la API en `http://localhost:3000`. El backend ya permite peticiones de otro origen (`cors`). La recarga automática de Live Server no interfiere con la aplicación.

### Opción C: el servidor incorporado de Python

Mantén el backend en ejecución y, en una segunda terminal:

```bash
cd FRONTEND
python3 -m http.server 8080
```

Abre:

> **http://localhost:8080/**

Ejecuta el comando **dentro de `FRONTEND`**. Ejecutarlo desde la raíz del repositorio reproduce la página sin estilos. Para escuchar solo en tu equipo, añade `--bind 127.0.0.1`. Detenlo con `Ctrl+C`. Las páginas llaman entonces a la API en `http://localhost:3000`.

### Opción D: cualquier otro servidor estático

Funciona cualquier servidor estático cuya raíz sea `FRONTEND`. Por ejemplo, `npx serve FRONTEND -l 8080` (necesita internet la primera vez para descargar `serve`).

### Resumen

| Opción | Comandos | Abrir |
|---|---|---|
| A. Solo el backend (recomendada) | `cd BACKEND && npm start` | http://localhost:3000/ |
| B. Live Server o Five Server | `cd BACKEND && npm start`, luego **Go Live** con raíz `FRONTEND` | http://127.0.0.1:5500/ |
| C. Python | `cd BACKEND && npm start` y, en otra terminal, `cd FRONTEND && python3 -m http.server 8080` | http://localhost:8080/ |
| D. Otro servidor estático | Backend en marcha y servidor con raíz `FRONTEND` (p. ej. `npx serve FRONTEND -l 8080`) | El puerto elegido |

---

## 4. Usar la aplicación web

### 4.1 Sitio público (sin cuenta)

| Página | Ruta | Qué hace |
|---|---|---|
| Inicio | `/` o `/index.html` | Hero, clima de un destino y unas fechas, próximas salidas |
| Catálogo | `/HTML/Main/catalogo.html` | Búsqueda por destino, tipo, fechas de salida y precio máximo. Los filtros quedan en la URL, así que una búsqueda se puede compartir |
| Paquetes | `/HTML/Main/paquetes.html` | Todos los paquetes publicados |
| Detalle del paquete | `/HTML/Main/paquete-detalle.html?id=1` | Servicios incluidos, itinerario, cupos disponibles, clima para las fechas del viaje, botón de reservar |
| Nosotros | `/HTML/Main/nosotros.html` | Página editorial |
| Proveedores | `/HTML/Main/proveedores.html` | Cómo se seleccionan los proveedores (ningún dato de proveedores es público) |
| PQR | `/HTML/Main/pqr.html` | A los visitantes se les pide iniciar sesión. Los clientes con sesión pueden radicar una solicitud |

### 4.2 Cuentas

| Página | Ruta |
|---|---|
| Iniciar sesión | `/HTML/Login/login.html` |
| Registrarse (crea una cuenta **Cliente**) | `/HTML/Login/registro.html` |
| Olvidé mi contraseña | `/HTML/Login/recuperar.html` |
| Nueva contraseña (desde el enlace enviado por correo, `?token=...`) | `/HTML/Login/restablecer.html` |

Después de iniciar sesión, cada rol llega a su propio panel. La sesión se guarda en la pestaña del navegador (`sessionStorage`) y termina con **Cerrar sesión** o cuando el token vence (8 horas por defecto). Las páginas de otro rol te devuelven a tu propio panel. Sin sesión, te envían a la página de inicio de sesión.

### 4.3 Paneles

| Rol | Página inicial | Páginas |
|---|---|---|
| **Administrador** | `/HTML/Management_Dashboard/index.html` | Resumen, Consola de API, Paquetes, Itinerarios, Reservas, Ventas y pagos, Clientes, PQR, Proveedores, Contratos, Transporte, Clima, Usuarios, Roles y permisos, Notificaciones, Desempeño, Auditoría, Mi perfil |
| **Cliente** | `/HTML/Personal_Dashboard/index.html` | Resumen, Reservar un paquete, Mis reservas, Encuestas, Mis PQR, Mi perfil. Un cliente solo ve sus propios datos |
| **Agente de viajes** | `/HTML/Worker_Dashboard/index.html` | Resumen, Agenda, Clientes, Reservas, Ventas, Notificaciones, Desempeño, Mi perfil. Estas páginas son de **solo lectura**: las acciones de crear, editar, confirmar, cancelar y reenviar muestran un aviso de que pertenecen al área ejecutiva |

Las páginas de gestión siguen una misma disposición:

- Una **lista** de registros con filtros y páginas.
- **Ver** carga un registro en un panel de detalle.
- **Seleccionar** copia el ID del registro en todos los formularios de operación.
- **Nuevo registro** abre el formulario de creación.
- Cada otra operación (actualizar, cambiar estado, eliminar…) tiene su propio formulario. Las destructivas exigen marcar una casilla de confirmación.

La **Consola de API** (`/HTML/Management_Dashboard/api-console.html`, solo administrador) puede ejecutar cualquiera de las 191 operaciones con las mismas funciones del frontend que usan las páginas. Muestra el estado HTTP, el tiempo y la respuesta normalizada.

---

## 5. Referencia de la API del backend

### 5.1 URLs base y autenticación

| API | URL base | Notas |
|---|---|---|
| API principal | `http://localhost:3000/api/v1` | JSON. La mayoría de las rutas necesitan un token |
| Clima | `http://localhost:3000/api/weather` | Pública. Query: `latitude`, `longitude`, `timezone`, `startDate`, `endDate`, `forecastDays`, `refresh` |

Las rutas protegidas necesitan la cabecera `Authorization: Bearer <token>`. El token se obtiene de `POST /api/v1/auth/login` o `POST /api/v1/auth/registro`:

```bash
# iniciar sesión y conservar el token
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"you@example.com","contrasena":"YourPassword1!"}'

# llamar a una ruta protegida
curl -s http://localhost:3000/api/v1/clientes/me -H 'Authorization: Bearer <token>'

# ejemplos públicos
curl -s 'http://localhost:3000/api/v1/catalogo/paquetes?destino=Cartagena&page=1&limit=12'
curl -s 'http://localhost:3000/api/weather?latitude=10.39&longitude=-75.48&timezone=America/Bogota&startDate=2026-12-05&endDate=2026-12-07'
```

### 5.2 Formatos de respuesta

Las respuestas usan `{ success, message, data }`. Los errores de validación
devuelven `400`; los recursos inexistentes, `404`; y los fallos del proveedor
de clima se degradan a `200` con `data.status` en
`available | partial | fallback | unavailable`, sin romper cotizaciones ni
reservas.

#### Formato de respuesta unificado

```json
{ "ok": true, "data": ..., "meta": { "page": 1, "limit": 10, "total": 100, "devueltos": 10 } }
```
Errores:
```json
{ "ok": false, "error": { "code": "VALIDACION|CONFLICTO|NO_ENCONTRADO|NO_AUTORIZADO|PROHIBIDO|TASA_EXCEDIDA", "message": "...", "details": null } }
```

El backend responde con tres formas. `FRONTEND/HTML/JavaScript_Fetch/core/http.js` las convierte todas en un único objeto, así que las páginas nunca tratan con las diferencias:

| Forma | La usan | Éxito | Error |
|---|---|---|---|
| Principal | auth, catálogo y los routers de negocio | `{ ok: true, mensaje, data, meta }` | `{ ok: false, error: { codigo, mensaje, detalles } }` |
| CRUD genérico | pagos, permisos, plantillas, bitácora, tokens y similares | `{ success: true, message, data }` con campos en camelCase | `{ success: false, message }` |
| Clima | `/api/weather` | `{ success: true, data: { status, forecastAvailability, daily, attribution } }` | `{ success: false, message }` |

Las listas paginadas incluyen `meta: { total, pagina, limite, totalPaginas, hayPaginaSiguiente, hayPaginaAnterior }`. Envía `page` y `limit` en la query.

### 5.3 Rutas de la API (routers genéricos)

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

#### Nota sobre `cliente-categorias`

La relación cliente-categoría usa una clave compuesta y no expone `PUT`:

- `POST   /api/cliente-categorias`
- `GET    /api/cliente-categorias`
- `GET    /api/cliente-categorias/:idCliente/:idCategoria`
- `DELETE /api/cliente-categorias/:idCliente/:idCategoria`

### 5.4 Parámetros requeridos por endpoint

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

#### Parámetros de `cliente-categorias`

| Método | Endpoint | Parámetros |
|---|---|---|
| `POST` | `/api/cliente-categorias` | `{"idCliente": 2, "idCategoria": 2}` |
| `GET` | `/api/cliente-categorias/:idCliente/:idCategoria` | `idCliente` y `idCategoria` en la URL |
| `DELETE` | `/api/cliente-categorias/:idCliente/:idCategoria` | `idCliente` y `idCategoria` en la URL |

### 5.5 API v1 — Especificaciones implementadas (13 módulos)

Todas las rutas de negocio se montan bajo **`/api/v1`** (ver `BACKEND/src/config/app.js:58`). El formato de respuesta unificado de estas rutas está en la sección 5.2.
Los endpoints públicos (sin autenticación) son: `/api/v1/auth/*`, `/api/v1/catalogo/*`.
El resto requieren **JWT Bearer Token** y permiso sobre el módulo correspondiente.

#### Autenticación (Spec 003 — `/api/v1/auth`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/login` | Iniciar sesión (devuelve JWT + usuario) | Público |
| POST | `/api/v1/auth/logout` | Cerrar sesión (revoca JTI) | Requiere token |
| POST | `/api/v1/auth/recuperar` | Solicitar enlace de recuperación | Público |
| POST | `/api/v1/auth/restablecer` | Restablecer contraseña con token | Público |
| POST | `/api/v1/auth/registro` | Registro de cliente (crea usuario + ficha) | Público |

**Ejemplos Postman (JSON body):**

```json
// POST /api/v1/auth/login
{ "correo": "usuario@ejemplo.com", "contrasena": "Passw0rd!" }

// POST /api/v1/auth/recuperar
{ "correo": "usuario@ejemplo.com" }

// POST /api/v1/auth/restablecer
{ "token": "abc123...", "contrasena": "NewPass1!", "confirmacion": "NewPass1!" }

// POST /api/v1/auth/registro
{ "nombre_completo": "Juan Pérez", "tipo_documento": "CC", "numero_documento": "1020304050", "correo": "juan@ejemplo.com", "celular": "3001234567", "contrasena": "Passw0rd!", "confirmacion": "Passw0rd!", "acepta_tratamiento_datos": true }
```

---

#### 001 Roles y permisos (`/api/v1/roles`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/roles` | roles.crear | Crear rol |
| GET | `/api/v1/roles?page&limit&q&estado` | roles.ver | Listar/filtrar roles |
| GET | `/api/v1/roles/:id` | roles.ver | Detalle de rol (incluye módulos y usuarios) |
| PUT | `/api/v1/roles/:id` | roles.editar | Editar rol |
| PATCH | `/api/v1/roles/:id/estado` | roles.cambiar_estado | Cambiar estado (activo/inactivo) |
| POST | `/api/v1/roles/:id/modulos` | roles.editar | Asignar/actualizar módulo a rol |
| GET | `/api/v1/roles/:id/modulos` | roles.ver | Listar módulos del rol |
| DELETE | `/api/v1/roles/:id/modulos/:idModulo` | roles.editar | Retirar módulo del rol |

**Postman examples:**

```json
// POST /api/v1/roles
{ "nombre": "Asesor Ventas", "descripcion": "Acceso a reservas y clientes", "estado": "activo" }

// PUT /api/v1/roles/1
{ "nombre": "Asesor Senior", "descripcion": "Acceso ampliado", "estado": "activo" }

// PATCH /api/v1/roles/1/estado
{ "estado": "inactivo" }

// POST /api/v1/roles/1/modulos
{ "id_modulo": 3, "puede_ver": 1, "puede_crear": 1, "puede_editar": 0, "puede_cambiar_estado": 0 }
```

---

#### 002 Gestión de usuarios (`/api/v1/usuarios`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/usuarios` | usuarios.crear | Crear usuario (bcrypt, email único, rol activo) |
| GET | `/api/v1/usuarios?page&limit&q&estado&rol` | usuarios.ver | Listar/filtrar usuarios |
| GET | `/api/v1/usuarios?q=texto` | usuarios.ver | Buscar por id/nombre/correo |
| GET | `/api/v1/usuarios/:id` | usuarios.ver | Detalle (sin contraseña) |
| PUT | `/api/v1/usuarios/:id` | usuarios.editar | Editar nombre y rol (email inmutable) |
| PATCH | `/api/v1/usuarios/:id/estado` | usuarios.cambiar_estado | Cambiar estado con observación obligatoria |
| GET | `/api/v1/reportes/usuarios?rol&estado&formato` | usuarios.ver | Reporte exportable CSV/PDF |

**Postman examples:**

```json
// POST /api/v1/usuarios
{ "nombre_completo": "María López", "correo": "maria@ejemplo.com", "contrasena": "Passw0rd!", "id_rol": 2 }

// PUT /api/v1/usuarios/5
{ "nombre_completo": "María López García", "id_rol": 3 }

// PATCH /api/v1/usuarios/5/estado
{ "estado": "inactivo", "observacion": "Retiro voluntario" }
```

---

#### 004 Paquetes turísticos (`/api/v1/paquetes`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/paquetes` | /paquetes.crear | Crear paquete (estado borrador) |
| GET | `/api/v1/paquetes?page&limit&q&estado` | /paquetes.ver | Listar/filtrar |
| GET | `/api/v1/paquetes/:id` | /paquetes.ver | Detalle (con servicios e itinerarios) |
| PUT | `/api/v1/paquetes/:id` | /paquetes.editar | Editar paquete (no reducir capacidad < reservas) |
| PATCH | `/api/v1/paquetes/:id/estado` | /paquetes.cambiar_estado | Cambiar estado (borrador↔publicado→inactivo) |
| POST | `/api/v1/paquetes/:id/servicios` | /paquetes.editar | Asociar servicio de proveedor |
| DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | /paquetes.editar | Eliminar servicio (bloquea si es el último en publicado) |
| POST | `/api/v1/paquetes/:id/itinerarios` | /paquetes.editar | Crear itinerario anidado |
| GET | `/api/v1/paquetes/:id/transportes` | /paquetes.ver | Listar transportes programados |
| POST | `/api/v1/paquetes/:id/transportes` | /paquetes.editar | Programar transporte para el paquete |

**Postman examples:**

```json
// POST /api/v1/paquetes
{ "nombre": "Cartagena 5 días", "descripcion": "Paquete todo incluido", "destino_principal": "Cartagena", "tipo_destino": "nacional", "precio_base": 1200000, "fecha_inicio": "2026-06-01", "fecha_fin": "2026-06-05", "capacidad_maxima": 30 }

// PATCH /api/v1/paquetes/1/estado
{ "estado": "publicado" }

// POST /api/v1/paquetes/1/servicios
{ "tipo": "hotel", "descripcion": "Hotel 4* frente al mar", "precio_incluido": 300000, "id_servicio_proveedor": 5 }
```

---

#### Catálogo Público (`/api/v1/catalogo`) — Sin autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax` | Listar paquetes publicados con filtros |
| GET | `/api/v1/catalogo/paquetes/:id` | Detalle público (servicios + itinerarios activos) |
| GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | Cupos disponibles (capacidad - reservas activas) |

---

#### 005 Itinerarios (`/api/v1/itinerarios`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| GET | `/api/v1/itinerarios?page&limit&paquete&estado` | /itinerarios.ver | Listar/filtrar |
| GET | `/api/v1/itinerarios/:id` | /itinerarios.ver | Detalle con actividades agrupadas por día |
| PUT | `/api/v1/itinerarios/:id` | /itinerarios.editar | Editar itinerario |
| PATCH | `/api/v1/itinerarios/:id/estado` | /itinerarios.cambiar_estado | Cambiar estado (borrador/activo/inactivo) |
| POST | `/api/v1/itinerarios/:id/actividades` | /itinerarios.editar | Agregar actividad (valida día/hora sin solape) |
| PUT | `/api/v1/actividades-itinerario/:id` | /itinerarios.editar | Actualizar actividad |
| DELETE | `/api/v1/actividades-itinerario/:id` | /itinerarios.editar | Eliminar actividad |

**Postman examples:**

```json
// POST /api/v1/paquetes/1/itinerarios
{ "nombre": "Cultural Cartagena", "descripcion": "Recorrido histórico", "tipo": "cultural", "fecha_inicio": "2026-06-01", "fecha_fin": "2026-06-05", "precio_persona": 150000 }

// POST /api/v1/itinerarios/1/actividades
{ "dia": 1, "hora_inicio": "09:00:00", "hora_fin": "12:00:00", "actividad": "City tour", "lugar": "Centro histórico", "id_servicio_proveedor": 3 }
```

---

#### 006 Proveedores (`/api/v1/proveedores`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/proveedores` | proveedores.crear | Registrar proveedor (NIT único) |
| GET | `/api/v1/proveedores?page&limit&q&tipo&estado` | proveedores.ver | Listar/filtrar (incluye estado de contrato) |
| GET | `/api/v1/proveedores/:id` | proveedores.ver | Detalle (servicios, contratos, transportes) |
| PUT | `/api/v1/proveedores/:id` | proveedores.editar | Actualizar proveedor |
| PATCH | `/api/v1/proveedores/:id/estado` | proveedores.cambiar_estado | Cambiar estado (bloquea si servicios en paquetes publicados) |
| GET | `/api/v1/proveedores/:id/servicios` | proveedores.ver | Listar servicios del proveedor |
| POST | `/api/v1/proveedores/:id/servicios` | proveedores.crear | Registrar servicio del proveedor |
| PUT | `/api/v1/servicios-proveedor/:id` | proveedores.editar | Actualizar servicio de proveedor |
| GET | `/api/v1/proveedores?tipo=transporte&contrato=vigente` | proveedores.ver | Filtro para validar contratos de transporte |

**Postman examples:**

```json
// POST /api/v1/proveedores
{ "nombre": "Hotel Caribe", "nit": "900123456-7", "tipo": "hotel", "rnt": "12345", "contacto_nombre": "Carlos Pérez", "telefono": "3001234567", "correo": "contacto@hotelcaribe.com", "direccion": "Calle 1 #2-3", "ciudad": "Cartagena" }

// POST /api/v1/proveedores/1/servicios
{ "nombre": "Habitación doble", "tipo": "hotel", "tarifa": 150000, "unidad": "noche" }
```

---

#### 007 Contratos (`/api/v1/contratos`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/contratos` | contratos.crear | Registrar contrato (evita solapes por proveedor) |
| GET | `/api/v1/contratos?page&limit&proveedor&estado&desde&hasta` | contratos.ver | Listar/filtrar (estado calculado por fechas/otrosíes) |
| GET | `/api/v1/contratos/por-vencer?dias=30` | contratos.ver | Contratos que vencen en N días |
| GET | `/api/v1/contratos/:id` | contratos.ver | Detalle con otrosíes y alertas |
| PUT | `/api/v1/contratos/:id` | contratos.editar | Actualizar condiciones |
| POST | `/api/v1/contratos/:id/otrosies` | contratos.editar | Registrar otrosí (solo si no finalizado) |

**Postman examples:**

```json
// POST /api/v1/contratos
{ "id_proveedor": 1, "fecha_inicio": "2026-01-01", "fecha_fin": "2026-12-31", "condiciones": "Tarifas preferenciales", "valor_pactado": 5000000 }

// POST /api/v1/contratos/1/otrosies
{ "numero": 1, "fecha": "2026-06-01", "descripcion": "Extensión de vigencia", "nueva_fecha_fin": "2027-06-30" }
```

---

#### 008 Transporte (`/api/v1/transportes`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/transportes` | transportes.crear | Registrar transporte (proveedor activo + contrato vigente, placa única/proveedor) |
| GET | `/api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete` | transportes.ver | Listar/filtrar |
| GET | `/api/v1/transportes/:id` | transportes.ver | Detalle con programaciones |
| PUT | `/api/v1/transportes/:id` | transportes.editar | Actualizar (no reducir capacidad < cupos asignados) |
| PATCH | `/api/v1/transportes/:id/estado` | transportes.cambiar_estado | Inactivar (bloquea si tiene programaciones futuras) |
| POST | `/api/v1/paquetes/:id/transportes` | /paquetes.editar | Programar transporte para paquete (valida solape, contrato, capacidad) |
| GET | `/api/v1/paquetes/:id/transportes` | /paquetes.ver | Listar transportes programados del paquete |

**Postman examples:**

```json
// POST /api/v1/transportes
{ "id_proveedor": 3, "tipo_vehiculo": "bus", "placa_o_codigo": "ABC123", "capacidad": 45, "disponibilidad": "disponible" }

// POST /api/v1/paquetes/1/transportes
{ "id_transporte": 1, "fecha_hora_salida": "2026-06-01 06:00:00", "punto_encuentro": "Terminal Norte", "fecha_hora_regreso": "2026-06-05 20:00:00", "cupos_asignados": 30 }
```

---

#### 009 Reservas (`/api/v1/reservas`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/reservas` | reservas.crear | Crear reserva (transaccional: valida cupos, calcula total, genera código RV-YYYY-NNNN) |
| GET | `/api/v1/reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente` | reservas.ver | Panel de reservas con filtros |
| GET | `/api/v1/reservas/:id` | reservas.ver | Detalle con pasajeros |
| PATCH | `/api/v1/reservas/:id/confirmacion` | reservas.cambiar_estado | Confirmar reserva (pendiente → confirmada) |
| PUT | `/api/v1/reservas/:id` | reservas.editar | Modificar (fechas, pasajeros, transporte, revalida cupos) |
| PATCH | `/api/v1/reservas/:id/cancelacion` | reservas.cambiar_estado | Cancelar (libera cupos, motivo obligatorio) |
| GET | `/api/v1/reservas/:id/informe.pdf` | reservas.ver | Generar informe de viaje (stub) |
| POST | `/api/v1/reservas/:id/voucher/envio` | reservas.ver | Reenviar voucher (stub) |
| GET | `/api/v1/clientes/me/reservas` | (own) | Mis reservas (cliente autenticado) |

**Postman examples:**

```json
// POST /api/v1/reservas
{ "id_cliente": 1, "id_paquete": 1, "id_programacion": 2, "pasajeros": [ { "nombre_completo": "Juan Pérez", "tipo_documento": "CC", "numero_documento": "1020304050", "fecha_nacimiento": "1990-05-15", "telefono": "3001234567" }, { "nombre_completo": "Ana Pérez", "tipo_documento": "TI", "numero_documento": "1020304051", "fecha_nacimiento": "2010-03-20", "telefono": "3001234567" } ], "documentacion_completa": false }

// PATCH /api/v1/reservas/1/confirmacion
{}

// PATCH /api/v1/reservas/1/cancelacion
{ "motivo_cancelacion": "Cambio de planes familiares" }

// PUT /api/v1/reservas/1
{ "id_programacion": 3, "documentacion_completa": true, "pasajeros": [ { "nombre_completo": "Juan Pérez", "tipo_documento": "CC", "numero_documento": "1020304050" } ] }
```

---

#### 010 Notificaciones (`/api/v1/notificaciones`, `/api/v1/envios-notificacion`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| GET | `/api/v1/notificaciones/configuracion` | notificaciones.ver | Obtener config global (singleton id=1) |
| PUT | `/api/v1/notificaciones/configuracion` | notificaciones.editar | Actualizar config global |
| PUT | `/api/v1/notificaciones/plantillas/:tipo` | notificaciones.editar | Actualizar plantilla por tipo (confirmacion/recordatorio/cambio/cancelacion) |
| GET | `/api/v1/envios-notificacion?estado&tipo` | notificaciones.ver | Historial de envíos con filtros |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | notificaciones.editar | Reenviar notificación fallida |

**Postman examples:**

```json
// PUT /api/v1/notificaciones/configuracion
{ "notificaciones_globales": true }

// PUT /api/v1/notificaciones/plantillas/confirmacion
{ "asunto": "¡Tu reserva está confirmada!", "cuerpo_html": "<p>Hola {nombre_cliente}, tu reserva {codigo_reserva} para {paquete} el {fecha_viaje} ha sido confirmada.</p>", "activa": true }
```

> **Nota:** Los disparadores automáticos (confirmación de reserva, recordatorio 48h, cambios/cancelaciones) y el job programado de recordatorios están implementados como stubs; requieren integración con servicio de correo (nodemailer) y scheduler (node-cron).

---

#### 011 Ventas y Pagos (`/api/v1/ventas`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/ventas` | ventas.crear | Registrar venta (solo reserva confirmada, una venta activa por reserva) |
| GET | `/api/v1/ventas?desde&hasta&estado&metodo&formato` | ventas.ver | Historial con filtros, totales y export CSV |
| GET | `/api/v1/ventas/:id` | ventas.ver | Detalle con pagos |
| POST | `/api/v1/ventas/:id/pagos` | ventas.crear | Registrar pago/abono (valida valor ≤ saldo, ref obligatoria salvo efectivo) |
| PATCH | `/api/v1/ventas/:id/anulacion` | ventas.cambiar_estado | Anular venta (motivo obligatorio, calcula reembolso pendiente) |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | ventas.ver | Comprobante PDF (stub) |

**Postman examples:**

```json
// POST /api/v1/ventas
{ "id_reserva": 1 }

// POST /api/v1/ventas/1/pagos
{ "metodo": "tarjeta", "valor": 500000, "referencia": "TX-20260601-001", "resultado": "aprobado", "comprobante_numero": "COMP-001" }

// PATCH /api/v1/ventas/1/anulacion
{ "motivo_anulacion": "Error en registro, reserva cancelada" }
```

---

#### 012 CRM — Clientes (`/api/v1/clientes`, `/api/v1/pqr`, `/api/v1/categorias-interes`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/clientes` | clientes.crear | Registrar ficha (con/sin usuario, doc único, autorización datos) |
| GET | `/api/v1/clientes?q&categoria&page&limit` | clientes.ver | Listar/buscar/filtrar por categoría |
| GET | `/api/v1/clientes/me` | (own) | Mi perfil (cliente autenticado) |
| PUT | `/api/v1/clientes/me` | (own) | Actualizar mi perfil |
| GET | `/api/v1/clientes/me/reservas` | (own) | Mis reservas |
| GET | `/api/v1/clientes/me/pqr` | (own) | Mis PQR |
| GET | `/api/v1/clientes/:id` | clientes.ver | Detalle con categorías |
| PUT | `/api/v1/clientes/:id` | clientes.editar | Actualizar ficha (admin) |
| GET | `/api/v1/clientes/:id/historial` | clientes.ver | Historial unificado (reservas, ventas, interacciones, PQR, encuestas) |
| POST | `/api/v1/clientes/:id/interacciones` | clientes.editar | Registrar interacción |
| PUT | `/api/v1/clientes/:id/categorias` | clientes.editar | Asignar categorías (reemplaza todas) |
| GET | `/api/v1/categorias-interes` | (ver) | Listar categorías |
| POST | `/api/v1/categorias-interes` | (crear) | Crear categoría |
| POST | `/api/v1/pqr` | (crear) | Radicar PQR (genera radicado PQR-YYYY-NNNN) |
| GET | `/api/v1/pqr?estado` | pqr.ver | Bandeja PQR (admin, resalta >10 días) |
| PATCH | `/api/v1/pqr/:id/respuesta` | pqr.editar | Responder PQR (notifica cliente) |
| PATCH | `/api/v1/pqr/:id/cierre` | pqr.editar | Cerrar PQR (solo si respondida) |

**Postman examples:**

```json
// POST /api/v1/clientes
{ "tipo_documento": "CC", "numero_documento": "1020304050", "nombre_completo": "Juan Pérez", "correo": "juan@ejemplo.com", "celular": "3001234567", "fecha_nacimiento": "1990-05-15", "ciudad": "Medellín", "preferencias": "Playa, aventura", "acepta_tratamiento_datos": true }

// PUT /api/v1/clientes/1/categorias
{ "categorias": [1, 3] }

// POST /api/v1/pqr
{ "tipo": "reclamo", "id_reserva": 5, "descripcion": "El hotel no correspondía a lo ofertado" }

// PATCH /api/v1/pqr/1/respuesta
{ "respuesta": "Hemos contactado al proveedor y se ofrece compensación..." }
```

---

#### 013 Desempeño (`/api/v1/desempeno`, `/api/v1/encuestas`, `/api/v1/reportes`, `/api/v1/indicadores`)

| Método | Endpoint | Permiso | Descripción |
|--------|----------|---------|-------------|
| POST | `/api/v1/encuestas` | (crear) | Registrar encuesta (1 por reserva finalizada, anónima opcional) |
| GET | `/api/v1/encuestas/pendientes` | desempeno.ver | Encuestas sin categorizar |
| PATCH | `/api/v1/encuestas/:id/categoria` | desempeno.editar | Categorizar (excelente/bueno/regular/malo) |
| GET | `/api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor` | desempeno.ver | Análisis de feedback (promedios, evolución, categorías) |
| POST | `/api/v1/desempeno/informes` | desempeno.crear | Generar informe personalizado |
| GET | `/api/v1/desempeno/informes/:id?formato` | desempeno.ver | Obtener informe (export PDF/Excel stub) |
| POST | `/api/v1/desempeno/informes/:id/envio` | desempeno.ver | Enviar informe por correo (stub) |
| GET | `/api/v1/reportes/reservas?periodo&desde&hasta&formato` | desempeno.ver | Reporte reservas/ingresos/cancelaciones |
| GET | `/api/v1/reportes/proveedores?desde&hasta&formato` | desempeno.ver | Reporte uso por proveedor |
| GET | `/api/v1/indicadores?periodo` | desempeno.ver | Dashboard KPIs (reservas, ingresos, ocupación, top paquetes, calificación, PQR abiertas, contratos por vencer) |

**Postman examples:**

```json
// POST /api/v1/encuestas
{ "id_reserva": 10, "id_cliente": 5, "calificacion": 4, "comentario": "Muy buena experiencia, el guía excelente" }

// PATCH /api/v1/encuestas/1/categoria
{ "categoria": "bueno" }

// POST /api/v1/desempeno/informes
{ "tipo": "ejecucion_paquetes", "periodo_inicio": "2026-01-01", "periodo_fin": "2026-01-31", "parametros": { "paquetes": [1,2,3], "metricas": ["reservas","ocupacion","calificacion"] } }
```

### 5.6 Resumen de códigos de estado HTTP

| Código | Uso |
|--------|-----|
| 200 | OK (GET, PUT, PATCH exitosos) |
| 201 | Created (POST exitoso) |
| 204 | No Content (DELETE exitoso) |
| 400 | Solicitud malformada |
| 401 | Token faltante/inválido/expirado |
| 403 | Permiso insuficiente |
| 404 | Recurso no encontrado |
| 409 | Conflicto de negocio (duplicado, regla de estado, capacidad) |
| 422 | Error de validación de campos |
| 429 | Tasa excedida (lockout login) |
| 500 | Error interno |

---

## 6. Módulo Open-Meteo

Toda la funcionalidad de clima vive en `BACKEND/open_meteo/`. `src/` solo
conserva el *wiring* de rutas y los cambios mínimos de compatibilidad del CRUD
de paquetes.

- Entorno de ejecución: **Node.js >= 24** (probado con `v24.22.1`).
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
> en esta guía (`PROJECT_GUIDE.md`).

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/weather` | Clima por coordenadas. |
| `GET` | `/api/paquetes-turisticos/:id/weather` | Clima del destino del paquete. |
| `GET` | `/api/itinerarios/:id/weather` | Clima del itinerario (paquete/destino y paradas con destino propio). |

#### Parámetros de consulta (query params)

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

| Variable | Valor por defecto |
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

La atribución obligatoria de los datos de Open-Meteo está en el `README.md` de la raíz (sección «Atribución»).

---

## 7. Consumo de la API desde el frontend

### 7.1 Cómo llama el frontend a la API

Las páginas nunca llaman a `fetch` directamente. Cada recurso del backend tiene un módulo wrapper, `HTML/JavaScript_Fetch/<recurso>.fetch.js`, construido sobre `core/http.js`, el único archivo que usa `fetch`. Ese módulo añade el token (`Authorization: Bearer <token>`), aplica el tiempo de espera de 15 s, normaliza las tres formas de respuesta (`main`, `crud`, `weather`) y, ante un `401`, borra la sesión y redirige al inicio de sesión (`login.html?motivo=sesion-expirada`). Las páginas nunca construyen URLs a mano.

```js
import { listarPaquetes, obtenerPaquete } from '../catalogo.fetch.js';

const res = await listarPaquetes({ destino: 'Cartagena', page: 1, limit: 12 });
if (res.ok) {
  console.log(res.data, res.meta);      // filas y paginación
} else {
  console.log(res.status, res.error);   // { codigo, mensaje, detalles }
}
```

Cada llamada devuelve `{ ok, status, data, meta, mensaje, error, ms }`. Los endpoints de PDF devuelven en su lugar `{ ok, status, blob, contentType, ms }`.

- **Manifiesto.** `endpoint-manifest.js` describe cada operación: método, ruta, permiso, wrapper, pantalla, formato de respuesta, query y cuerpo. La consola de API de Gestión y `tools/verify-coverage.mjs` se generan a partir de él.
- **Sesión.** `core/session.js` guarda el token y el usuario, y expone `requireRole`, `dashboardFor` y `can`. Cada página privada carga su guarda (`guard-management`, `guard-personal` o `guard-worker`). Los permisos finos los aplica el backend con 403.
- **Clima.** Solo se usa `GET /api/weather`. `core/weather-places.js` traduce el destino a coordenadas y el navegador guarda las respuestas en memoria durante 10 minutos.

### 7.2 Enlace declarativo de datos

La mayoría de las páginas de los paneles no necesitan código propio: el HTML declara qué operación usa cada región y `core/bind.js` lee esos atributos:

- `data-list="recurso.funcion"` carga una tabla, con filtros, paginación y acciones por fila.
- `form[data-action="recurso.funcion"]` envía el formulario a un wrapper y muestra la respuesta, los errores por campo, un panel de detalle o la descarga de un PDF.

```html
<!-- una lista cargada desde paquetes.fetch.js#listar -->
<section data-list="paquetes.listar" data-id-field="id_paquete" data-autoload data-paginated>
  …<table><thead><tr><th data-field="nombre">Paquete</th><th data-role="col-acciones">Acciones</th></tr></thead><tbody></tbody></table>
  <!-- la fila ya maquetada: un <td data-field> por cada <th data-field>, en el mismo orden -->
  <template data-role="fila"><tr><td data-field="nombre" data-label="Paquete"></td><td data-role="acciones" data-label="Acciones"></td></tr></template>
  <!-- los botones que se clonan dentro de <td data-role="acciones"> -->
  <template data-role="acciones"><a href="#det-paquetes-obtener" data-fill-target="form-paquetes-obtener" data-submit="form-paquetes-obtener">Ver</a></template>
</section>

<!-- un formulario que llama a paquetes.fetch.js#cambiarEstado(id, body) -->
<form data-action="paquetes.cambiarEstado" data-params="id" data-refresh="lista-paquetes-listar">…</form>
```

```html
<section class="o-crud" data-list="usuarios.listar" data-autoload data-paginated data-limit="20">
  <form class="m-filtros" data-filter>…</form>
  …
</section>

<form data-action="usuarios.cambiarEstado" data-refresh="usuarios.listar">…</form>
```

- Las listas muestran su estado en `data-state` (`idle`, `loading`, `empty`, `error`, `ready`). Cada estado tiene su vista `[data-estado-vista]`.
- Los formularios de creación se abren en modales `:target` (`#modal-<recurso>-crear`).
- Las acciones destructivas exigen la casilla `_confirmar`.
- **Toda la estructura está en el HTML como `<template>`.** Cada lista tiene su fila maquetada `<template data-role="fila">`; `core/bind.js` la clona por cada registro y escribe el texto de cada `<td data-field>` (el formato sale de `data-format` o se infiere del nombre del campo). Las acciones por fila se clonan de `<template data-role="acciones">`. El detalle de «Consultar por ID» (`<dl>`, pares `<dt>`/`<dd>` y tablas anidadas) se arma clonando las plantillas `tpl-detalle-*` del bloque `<div hidden data-templates="detalle">` de cada página, y las descargas de PDF usan el enlace oculto `<a data-role="descarga">` de la página.
- JavaScript solo clona plantillas y escribe texto, `data-state`, atributos `data-*` y `aria-*`. No crea elementos con `createElement`, `insertRow` ni `insertCell`, no usa `innerHTML` y nunca asigna clases ni estilos. Todo el estilo, los menús, las pestañas y los modales son CSS.
- Si una lista no tiene `<template data-role="fila">`, queda en estado `error` y la consola indica qué lista es.

### 7.3 Cada endpoint, su función del frontend y su pantalla

«Función del frontend» significa `HTML/JavaScript_Fetch/<archivo>.fetch.js`, export `<función>`. Por ejemplo, `paquetes.listar()` es `listar` en `paquetes.fetch.js`. «Dónde se consume» es la página bajo `FRONTEND/HTML/` (o `index.html`) que la llama. Todos los endpoints se pueden ejecutar también desde la **Consola de API** del administrador. Los mismos datos, una tabla por grupo, están en `FRONTEND/docs/endpoint-coverage.md`.

**Columna Acceso de las tablas siguientes:**

- **Público:** sin token.
- **Con sesión:** cualquier token válido.
- `modulo:accion`: el rol necesita ese permiso (por ejemplo `reservas:crear`). El Administrador tiene todos los permisos.
- **Sin token (G4):** una ruta genérica del backend que hoy responde sin token. El frontend solo la llama desde páginas de panel protegidas.

| Grupo | Endpoints | Archivo(s) de wrapper |
|---|---|---|
| Público, auth, catálogo, clima | 9 | `auth.fetch.js`, `catalogo.fetch.js`, `weather.fetch.js` |
| Reportes | 3 | `reportes.fetch.js` |
| Paquetes | 10 | `paquetes.fetch.js` |
| Itinerarios | 5 | `itinerarios.fetch.js` |
| Actividades de itinerario | 2 | `actividades.fetch.js` |
| Proveedores | 7 | `proveedores.fetch.js` |
| Servicios de proveedor | 2 | `serviciosProveedor.fetch.js` |
| Contratos | 6 | `contratos.fetch.js` |
| Transportes | 5 | `transportes.fetch.js` |
| Reservas | 8 | `reservas.fetch.js` |
| Ventas | 6 | `ventas.fetch.js` |
| Clientes | 11 | `clientes.fetch.js` |
| Cliente-categorías | 4 | `clienteCategorias.fetch.js` |
| PQR | 4 | `pqr.fetch.js` |
| Categorías de interés | 2 | `categoriasInteres.fetch.js` |
| Notificaciones | 4 | `notificaciones.fetch.js` |
| Envíos de notificación | 2 | `enviosNotificacion.fetch.js` |
| Desempeño | 4 | `desempeno.fetch.js` |
| Encuestas | 3 | `encuestas.fetch.js` |
| Indicadores | 1 | `indicadores.fetch.js` |
| Roles | 8 | `roles.fetch.js` |
| Usuarios | 5 | `usuarios.fetch.js` |
| CRUD genérico | 80 | `serviciosPaquete.fetch.js`, `otrosies.fetch.js`, `alertasContrato.fetch.js`, `programaciones.fetch.js`, `pasajeros.fetch.js`, `pagos.fetch.js`, `interacciones.fetch.js`, `plantillas.fetch.js`, `configuracionNotif.fetch.js`, `informesEnvio.fetch.js`, `informesDesempeno.fetch.js`, `modulos.fetch.js`, `permisos.fetch.js`, `bitacora.fetch.js`, `tokensRecuperacion.fetch.js`, `tokensRevocados.fetch.js` |
| **Total** | **191** | |

<details>
<summary><strong>Público, auth, catálogo, clima</strong> (9)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/auth/login` | Público | `auth.login()` | `Login/login.html` |
| POST | `/api/v1/auth/logout` | Con sesión | `auth.logout()` | todas las áreas privadas |
| POST | `/api/v1/auth/recuperar` | Público | `auth.recuperar()` | `Login/recuperar.html` |
| POST | `/api/v1/auth/restablecer` | Público | `auth.restablecer()` | `Login/restablecer.html` |
| POST | `/api/v1/auth/registro` | Público | `auth.registro()` | `Login/registro.html` |
| GET | `/api/v1/catalogo/paquetes` | Público | `catalogo.listarPaquetes()` | `Main/catalogo.html` |
| GET | `/api/v1/catalogo/paquetes/:id` | Público | `catalogo.obtenerPaquete()` | `Main/paquete-detalle.html` |
| GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | Público | `catalogo.obtenerDisponibilidad()` | `Main/paquete-detalle.html` |
| GET | `/api/weather` | Público | `weather.obtenerClima()` | `index.html` |

</details>

<details>
<summary><strong>Reportes</strong> (3)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/reportes/usuarios` | `usuarios:ver` | `reportes.usuarios()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/reportes/reservas` | `desempeno:ver` | `reportes.reservas()` | `Management_Dashboard/desempeno.html` |
| GET | `/api/v1/reportes/proveedores` | `desempeno:ver` | `reportes.proveedores()` | `Management_Dashboard/desempeno.html` |

</details>

<details>
<summary><strong>Paquetes</strong> (10)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/paquetes` | `/paquetes:crear` | `paquetes.crear()` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/paquetes` | `/paquetes:ver` | `paquetes.listar()` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/paquetes/:id` | `/paquetes:ver` | `paquetes.obtener()` | `Management_Dashboard/paquetes.html` |
| PUT | `/api/v1/paquetes/:id` | `/paquetes:editar` | `paquetes.actualizar()` | `Management_Dashboard/paquetes.html` |
| PATCH | `/api/v1/paquetes/:id/estado` | `/paquetes:cambiar_estado` | `paquetes.cambiarEstado()` | `Management_Dashboard/paquetes.html` |
| POST | `/api/v1/paquetes/:id/servicios` | `/paquetes:editar` | `paquetes.asociarServicio()` | `Management_Dashboard/paquetes.html` |
| DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | `/paquetes:editar` | `paquetes.eliminarServicio()` | `Management_Dashboard/paquetes.html` |
| POST | `/api/v1/paquetes/:id/itinerarios` | `/paquetes:editar` | `paquetes.crearItinerario()` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/paquetes/:id/transportes` | `/paquetes:ver` | `paquetes.listarTransportes()` | `Management_Dashboard/paquetes.html` |
| POST | `/api/v1/paquetes/:id/transportes` | `/paquetes:editar` | `paquetes.programarTransporte()` | `Management_Dashboard/paquetes.html` |

</details>

<details>
<summary><strong>Itinerarios</strong> (5)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/itinerarios` | `/itinerarios:ver` | `itinerarios.listar()` | `Management_Dashboard/itinerarios.html` |
| GET | `/api/v1/itinerarios/:id` | `/itinerarios:ver` | `itinerarios.obtener()` | `Management_Dashboard/itinerarios.html` |
| PUT | `/api/v1/itinerarios/:id` | `/itinerarios:editar` | `itinerarios.actualizar()` | `Management_Dashboard/itinerarios.html` |
| PATCH | `/api/v1/itinerarios/:id/estado` | `/itinerarios:cambiar_estado` | `itinerarios.cambiarEstado()` | `Management_Dashboard/itinerarios.html` |
| POST | `/api/v1/itinerarios/:id/actividades` | `/itinerarios:editar` | `itinerarios.agregarActividad()` | `Management_Dashboard/itinerarios.html` |

</details>

<details>
<summary><strong>Actividades de itinerario</strong> (2)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| PUT | `/api/v1/actividades-itinerario/:id` | `/itinerarios:editar` | `actividades.actualizar()` | `Management_Dashboard/itinerarios.html` |
| DELETE | `/api/v1/actividades-itinerario/:id` | `/itinerarios:editar` | `actividades.eliminar()` | `Management_Dashboard/itinerarios.html` |

</details>

<details>
<summary><strong>Proveedores</strong> (7)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/proveedores` | `proveedores:crear` | `proveedores.crear()` | `Management_Dashboard/proveedores.html` |
| GET | `/api/v1/proveedores` | `proveedores:ver` | `proveedores.listar()` | `Management_Dashboard/proveedores.html` |
| GET | `/api/v1/proveedores/:id` | `proveedores:ver` | `proveedores.obtener()` | `Management_Dashboard/proveedores.html` |
| PUT | `/api/v1/proveedores/:id` | `proveedores:editar` | `proveedores.actualizar()` | `Management_Dashboard/proveedores.html` |
| PATCH | `/api/v1/proveedores/:id/estado` | `proveedores:cambiar_estado` | `proveedores.cambiarEstado()` | `Management_Dashboard/proveedores.html` |
| GET | `/api/v1/proveedores/:id/servicios` | `proveedores:ver` | `proveedores.listarServicios()` | `Management_Dashboard/proveedores.html` |
| POST | `/api/v1/proveedores/:id/servicios` | `proveedores:crear` | `proveedores.crearServicio()` | `Management_Dashboard/proveedores.html` |

</details>

<details>
<summary><strong>Servicios de proveedor</strong> (2)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| PUT | `/api/v1/servicios-proveedor/:id` | `proveedores:editar` | `serviciosProveedor.actualizar()` | `Management_Dashboard/proveedores.html` |
| PATCH | `/api/v1/servicios-proveedor/:id/estado` | `proveedores:cambiar_estado` | `serviciosProveedor.cambiarEstado()` | `Management_Dashboard/proveedores.html` |

</details>

<details>
<summary><strong>Contratos</strong> (6)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/contratos` | `contratos:crear` | `contratos.crear()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/contratos` | `contratos:ver` | `contratos.listar()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/contratos/por-vencer` | `contratos:ver` | `contratos.porVencer()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/contratos/:id` | `contratos:ver` | `contratos.obtener()` | `Management_Dashboard/contratos.html` |
| PUT | `/api/v1/contratos/:id` | `contratos:editar` | `contratos.actualizar()` | `Management_Dashboard/contratos.html` |
| POST | `/api/v1/contratos/:id/otrosies` | `contratos:editar` | `contratos.registrarOtrosi()` | `Management_Dashboard/contratos.html` |

</details>

<details>
<summary><strong>Transportes</strong> (5)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/transportes` | `transportes:crear` | `transportes.crear()` | `Management_Dashboard/transporte.html` |
| GET | `/api/v1/transportes` | `transportes:ver` | `transportes.listar()` | `Management_Dashboard/transporte.html` |
| GET | `/api/v1/transportes/:id` | `transportes:ver` | `transportes.obtener()` | `Management_Dashboard/transporte.html` |
| PUT | `/api/v1/transportes/:id` | `transportes:editar` | `transportes.actualizar()` | `Management_Dashboard/transporte.html` |
| PATCH | `/api/v1/transportes/:id/estado` | `transportes:cambiar_estado` | `transportes.cambiarEstado()` | `Management_Dashboard/transporte.html` |

</details>

<details>
<summary><strong>Reservas</strong> (8)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/reservas` | `reservas:crear` | `reservas.crear()` | `Management_Dashboard/reservas.html` |
| GET | `/api/v1/reservas` | `reservas:ver` | `reservas.listar()` | `Management_Dashboard/reservas.html` |
| GET | `/api/v1/reservas/:id` | `reservas:ver` | `reservas.obtener()` | `Management_Dashboard/reservas.html` |
| PATCH | `/api/v1/reservas/:id/confirmacion` | `reservas:cambiar_estado` | `reservas.confirmar()` | `Management_Dashboard/reservas.html` |
| PUT | `/api/v1/reservas/:id` | `reservas:editar` | `reservas.actualizar()` | `Management_Dashboard/reservas.html` |
| PATCH | `/api/v1/reservas/:id/cancelacion` | `reservas:cambiar_estado` | `reservas.cancelar()` | `Management_Dashboard/reservas.html` |
| GET | `/api/v1/reservas/:id/informe.pdf` | `reservas:ver` | `reservas.descargarInforme()` | `Management_Dashboard/reservas.html` |
| POST | `/api/v1/reservas/:id/voucher/envio` | `reservas:ver` | `reservas.enviarVoucher()` | `Management_Dashboard/reservas.html` |

</details>

<details>
<summary><strong>Ventas</strong> (6)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/ventas` | `ventas:crear` | `ventas.crear()` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/ventas` | `ventas:ver` | `ventas.listar()` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/ventas/:id` | `ventas:ver` | `ventas.obtener()` | `Management_Dashboard/ventas-pagos.html` |
| POST | `/api/v1/ventas/:id/pagos` | `ventas:crear` | `ventas.registrarPago()` | `Management_Dashboard/ventas-pagos.html` |
| PATCH | `/api/v1/ventas/:id/anulacion` | `ventas:cambiar_estado` | `ventas.anular()` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | `ventas:ver` | `ventas.descargarComprobante()` | `Management_Dashboard/ventas-pagos.html` |

</details>

<details>
<summary><strong>Clientes</strong> (11)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/clientes/me` | Con sesión | `clientes.obtenerPropio()` | `Personal_Dashboard/perfil.html` |
| PUT | `/api/v1/clientes/me` | Con sesión | `clientes.actualizarPropio()` | `Personal_Dashboard/perfil.html` |
| GET | `/api/v1/clientes/me/reservas` | Con sesión | `clientes.obtenerPropiasReservas()` | `Personal_Dashboard/reservas.html` |
| GET | `/api/v1/clientes/me/pqr` | Con sesión | `clientes.obtenerPropiosPqr()` | `Personal_Dashboard/pqr.html` |
| POST | `/api/v1/clientes` | `clientes:crear` | `clientes.crear()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/clientes` | `clientes:ver` | `clientes.listar()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/clientes/:id` | `clientes:ver` | `clientes.obtener()` | `Management_Dashboard/clientes.html` |
| PUT | `/api/v1/clientes/:id` | `clientes:editar` | `clientes.actualizar()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/clientes/:id/historial` | `clientes:ver` | `clientes.historial()` | `Management_Dashboard/clientes.html` |
| POST | `/api/v1/clientes/:id/interacciones` | `clientes:editar` | `clientes.registrarInteraccion()` | `Management_Dashboard/clientes.html` |
| PUT | `/api/v1/clientes/:id/categorias` | `clientes:editar` | `clientes.setCategorias()` | `Management_Dashboard/clientes.html` |

</details>

<details>
<summary><strong>Cliente-categorías</strong> (4)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/cliente-categorias` | Sin token (G4) | `clienteCategorias.crear()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/cliente-categorias` | Sin token (G4) | `clienteCategorias.listar()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | Sin token (G4) | `clienteCategorias.obtener()` | `Management_Dashboard/clientes.html` |
| DELETE | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | Sin token (G4) | `clienteCategorias.eliminar()` | `Management_Dashboard/clientes.html` |

</details>

<details>
<summary><strong>PQR</strong> (4)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/pqr` | Con sesión | `pqr.crear()` | `Personal_Dashboard/pqr.html` |
| GET | `/api/v1/pqr` | `pqr:ver` | `pqr.listar()` | `Management_Dashboard/pqr.html` |
| PATCH | `/api/v1/pqr/:id/respuesta` | `pqr:editar` | `pqr.responder()` | `Management_Dashboard/pqr.html` |
| PATCH | `/api/v1/pqr/:id/cierre` | `pqr:editar` | `pqr.cerrar()` | `Management_Dashboard/pqr.html` |

</details>

<details>
<summary><strong>Categorías de interés</strong> (2)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/categorias-interes` | `clientes:ver` | `categoriasInteres.listar()` | `Management_Dashboard/clientes.html` |
| POST | `/api/v1/categorias-interes` | `clientes:crear` | `categoriasInteres.crear()` | `Management_Dashboard/clientes.html` |

</details>

<details>
<summary><strong>Notificaciones</strong> (4)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/notificaciones/configuracion` | `notificaciones:ver` | `notificaciones.obtenerConfiguracion()` | `Management_Dashboard/notificaciones.html` |
| PUT | `/api/v1/notificaciones/configuracion` | `notificaciones:editar` | `notificaciones.actualizarConfiguracion()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/notificaciones/plantillas` | `notificaciones:ver` | `notificaciones.listarPlantillas()` | `Management_Dashboard/notificaciones.html` |
| PUT | `/api/v1/notificaciones/plantillas/:tipo` | `notificaciones:editar` | `notificaciones.actualizarPlantilla()` | `Management_Dashboard/notificaciones.html` |

</details>

<details>
<summary><strong>Envíos de notificación</strong> (2)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/envios-notificacion` | `notificaciones:ver` | `enviosNotificacion.listar()` | `Management_Dashboard/notificaciones.html` |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | `notificaciones:editar` | `enviosNotificacion.reenviar()` | `Management_Dashboard/notificaciones.html` |

</details>

<details>
<summary><strong>Desempeño</strong> (4)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/desempeno/retroalimentacion` | `desempeno:ver` | `desempeno.retroalimentacion()` | `Management_Dashboard/desempeno.html` |
| POST | `/api/v1/desempeno/informes` | `desempeno:crear` | `desempeno.generarInforme()` | `Management_Dashboard/desempeno.html` |
| GET | `/api/v1/desempeno/informes/:id` | `desempeno:ver` | `desempeno.obtenerInforme()` | `Management_Dashboard/desempeno.html` |
| POST | `/api/v1/desempeno/informes/:id/envio` | `desempeno:ver` | `desempeno.enviarInforme()` | `Management_Dashboard/desempeno.html` |

</details>

<details>
<summary><strong>Encuestas</strong> (3)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/encuestas/pendientes` | `desempeno:ver` | `encuestas.listarPendientes()` | `Management_Dashboard/desempeno.html` |
| POST | `/api/v1/encuestas` | Con sesión | `encuestas.crear()` | `Personal_Dashboard/encuestas.html` |
| PATCH | `/api/v1/encuestas/:id/categoria` | `desempeno:editar` | `encuestas.categorizar()` | `Management_Dashboard/desempeno.html` |

</details>

<details>
<summary><strong>Indicadores</strong> (1)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| GET | `/api/v1/indicadores` | `desempeno:ver` | `indicadores.obtener()` | `Management_Dashboard/index.html` |

</details>

<details>
<summary><strong>Roles</strong> (8)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/roles` | `roles:crear` | `roles.crear()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/roles` | `roles:ver` | `roles.listar()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/roles/:id` | `roles:ver` | `roles.obtener()` | `Management_Dashboard/roles-permisos.html` |
| PUT | `/api/v1/roles/:id` | `roles:editar` | `roles.actualizar()` | `Management_Dashboard/roles-permisos.html` |
| PATCH | `/api/v1/roles/:id/estado` | `roles:cambiar_estado` | `roles.cambiarEstado()` | `Management_Dashboard/roles-permisos.html` |
| POST | `/api/v1/roles/:id/modulos` | `roles:editar` | `roles.asignarModulo()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/roles/:id/modulos` | `roles:ver` | `roles.listarModulos()` | `Management_Dashboard/roles-permisos.html` |
| DELETE | `/api/v1/roles/:id/modulos/:idModulo` | `roles:editar` | `roles.retirarModulo()` | `Management_Dashboard/roles-permisos.html` |

</details>

<details>
<summary><strong>Usuarios</strong> (5)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/usuarios` | `usuarios:crear` | `usuarios.crear()` | `Management_Dashboard/usuarios.html` |
| GET | `/api/v1/usuarios` | `usuarios:ver` | `usuarios.listar()` | `Management_Dashboard/usuarios.html` |
| GET | `/api/v1/usuarios/:id` | `usuarios:ver` | `usuarios.obtener()` | `Management_Dashboard/usuarios.html` |
| PUT | `/api/v1/usuarios/:id` | `usuarios:editar` | `usuarios.actualizar()` | `Management_Dashboard/usuarios.html` |
| PATCH | `/api/v1/usuarios/:id/estado` | `usuarios:cambiar_estado` | `usuarios.cambiarEstado()` | `Management_Dashboard/usuarios.html` |

</details>

<details>
<summary><strong>CRUD genérico</strong> (80)</summary>

| Método | Endpoint | Acceso | Función del frontend | Dónde se consume |
|---|---|---|---|---|
| POST | `/api/v1/servicios-paquete` | Sin token (G4) | `serviciosPaquete.crear()` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/servicios-paquete` | Sin token (G4) | `serviciosPaquete.listar()` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/servicios-paquete/:id` | Sin token (G4) | `serviciosPaquete.obtener()` | `Management_Dashboard/paquetes.html` |
| PUT | `/api/v1/servicios-paquete/:id` | Sin token (G4) | `serviciosPaquete.actualizar()` | `Management_Dashboard/paquetes.html` |
| DELETE | `/api/v1/servicios-paquete/:id` | Sin token (G4) | `serviciosPaquete.eliminar()` | `Management_Dashboard/paquetes.html` |
| POST | `/api/v1/otrosies` | Sin token (G4) | `otrosies.crear()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/otrosies` | Sin token (G4) | `otrosies.listar()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/otrosies/:id` | Sin token (G4) | `otrosies.obtener()` | `Management_Dashboard/contratos.html` |
| PUT | `/api/v1/otrosies/:id` | Sin token (G4) | `otrosies.actualizar()` | `Management_Dashboard/contratos.html` |
| DELETE | `/api/v1/otrosies/:id` | Sin token (G4) | `otrosies.eliminar()` | `Management_Dashboard/contratos.html` |
| POST | `/api/v1/alertas-contrato` | Sin token (G4) | `alertasContrato.crear()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/alertas-contrato` | Sin token (G4) | `alertasContrato.listar()` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/alertas-contrato/:id` | Sin token (G4) | `alertasContrato.obtener()` | `Management_Dashboard/contratos.html` |
| PUT | `/api/v1/alertas-contrato/:id` | Sin token (G4) | `alertasContrato.actualizar()` | `Management_Dashboard/contratos.html` |
| DELETE | `/api/v1/alertas-contrato/:id` | Sin token (G4) | `alertasContrato.eliminar()` | `Management_Dashboard/contratos.html` |
| POST | `/api/v1/programaciones-transporte` | Sin token (G4) | `programaciones.crear()` | `Management_Dashboard/transporte.html` |
| GET | `/api/v1/programaciones-transporte` | Sin token (G4) | `programaciones.listar()` | `Management_Dashboard/transporte.html` |
| GET | `/api/v1/programaciones-transporte/:id` | Sin token (G4) | `programaciones.obtener()` | `Management_Dashboard/transporte.html` |
| PUT | `/api/v1/programaciones-transporte/:id` | Sin token (G4) | `programaciones.actualizar()` | `Management_Dashboard/transporte.html` |
| DELETE | `/api/v1/programaciones-transporte/:id` | Sin token (G4) | `programaciones.eliminar()` | `Management_Dashboard/transporte.html` |
| POST | `/api/v1/pasajeros` | Sin token (G4) | `pasajeros.crear()` | `Management_Dashboard/reservas.html` |
| GET | `/api/v1/pasajeros` | Sin token (G4) | `pasajeros.listar()` | `Management_Dashboard/reservas.html` |
| GET | `/api/v1/pasajeros/:id` | Sin token (G4) | `pasajeros.obtener()` | `Management_Dashboard/reservas.html` |
| PUT | `/api/v1/pasajeros/:id` | Sin token (G4) | `pasajeros.actualizar()` | `Management_Dashboard/reservas.html` |
| DELETE | `/api/v1/pasajeros/:id` | Sin token (G4) | `pasajeros.eliminar()` | `Management_Dashboard/reservas.html` |
| POST | `/api/v1/pagos` | Sin token (G4) | `pagos.crear()` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/pagos` | Sin token (G4) | `pagos.listar()` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/pagos/:id` | Sin token (G4) | `pagos.obtener()` | `Management_Dashboard/ventas-pagos.html` |
| PUT | `/api/v1/pagos/:id` | Sin token (G4) | `pagos.actualizar()` | `Management_Dashboard/ventas-pagos.html` |
| DELETE | `/api/v1/pagos/:id` | Sin token (G4) | `pagos.eliminar()` | `Management_Dashboard/ventas-pagos.html` |
| POST | `/api/v1/interacciones` | Sin token (G4) | `interacciones.crear()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/interacciones` | Sin token (G4) | `interacciones.listar()` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/interacciones/:id` | Sin token (G4) | `interacciones.obtener()` | `Management_Dashboard/clientes.html` |
| PUT | `/api/v1/interacciones/:id` | Sin token (G4) | `interacciones.actualizar()` | `Management_Dashboard/clientes.html` |
| DELETE | `/api/v1/interacciones/:id` | Sin token (G4) | `interacciones.eliminar()` | `Management_Dashboard/clientes.html` |
| POST | `/api/v1/plantillas-notificacion` | Sin token (G4) | `plantillas.crear()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/plantillas-notificacion` | Sin token (G4) | `plantillas.listar()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/plantillas-notificacion/:id` | Sin token (G4) | `plantillas.obtener()` | `Management_Dashboard/notificaciones.html` |
| PUT | `/api/v1/plantillas-notificacion/:id` | Sin token (G4) | `plantillas.actualizar()` | `Management_Dashboard/notificaciones.html` |
| DELETE | `/api/v1/plantillas-notificacion/:id` | Sin token (G4) | `plantillas.eliminar()` | `Management_Dashboard/notificaciones.html` |
| POST | `/api/v1/configuracion-notificaciones` | Sin token (G4) | `configuracionNotif.crear()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/configuracion-notificaciones` | Sin token (G4) | `configuracionNotif.listar()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/configuracion-notificaciones/:id` | Sin token (G4) | `configuracionNotif.obtener()` | `Management_Dashboard/notificaciones.html` |
| PUT | `/api/v1/configuracion-notificaciones/:id` | Sin token (G4) | `configuracionNotif.actualizar()` | `Management_Dashboard/notificaciones.html` |
| DELETE | `/api/v1/configuracion-notificaciones/:id` | Sin token (G4) | `configuracionNotif.eliminar()` | `Management_Dashboard/notificaciones.html` |
| POST | `/api/v1/informes-envio` | Sin token (G4) | `informesEnvio.crear()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/informes-envio` | Sin token (G4) | `informesEnvio.listar()` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/informes-envio/:id` | Sin token (G4) | `informesEnvio.obtener()` | `Management_Dashboard/notificaciones.html` |
| PUT | `/api/v1/informes-envio/:id` | Sin token (G4) | `informesEnvio.actualizar()` | `Management_Dashboard/notificaciones.html` |
| DELETE | `/api/v1/informes-envio/:id` | Sin token (G4) | `informesEnvio.eliminar()` | `Management_Dashboard/notificaciones.html` |
| POST | `/api/v1/informes-desempeno` | Sin token (G4) | `informesDesempeno.crear()` | `Management_Dashboard/desempeno.html` |
| GET | `/api/v1/informes-desempeno` | Sin token (G4) | `informesDesempeno.listar()` | `Management_Dashboard/desempeno.html` |
| GET | `/api/v1/informes-desempeno/:id` | Sin token (G4) | `informesDesempeno.obtener()` | `Management_Dashboard/desempeno.html` |
| PUT | `/api/v1/informes-desempeno/:id` | Sin token (G4) | `informesDesempeno.actualizar()` | `Management_Dashboard/desempeno.html` |
| DELETE | `/api/v1/informes-desempeno/:id` | Sin token (G4) | `informesDesempeno.eliminar()` | `Management_Dashboard/desempeno.html` |
| POST | `/api/v1/modulos` | Sin token (G4) | `modulos.crear()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/modulos` | Sin token (G4) | `modulos.listar()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/modulos/:id` | Sin token (G4) | `modulos.obtener()` | `Management_Dashboard/roles-permisos.html` |
| PUT | `/api/v1/modulos/:id` | Sin token (G4) | `modulos.actualizar()` | `Management_Dashboard/roles-permisos.html` |
| DELETE | `/api/v1/modulos/:id` | Sin token (G4) | `modulos.eliminar()` | `Management_Dashboard/roles-permisos.html` |
| POST | `/api/v1/permisos` | Sin token (G4) | `permisos.crear()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/permisos` | Sin token (G4) | `permisos.listar()` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/permisos/:id` | Sin token (G4) | `permisos.obtener()` | `Management_Dashboard/roles-permisos.html` |
| PUT | `/api/v1/permisos/:id` | Sin token (G4) | `permisos.actualizar()` | `Management_Dashboard/roles-permisos.html` |
| DELETE | `/api/v1/permisos/:id` | Sin token (G4) | `permisos.eliminar()` | `Management_Dashboard/roles-permisos.html` |
| POST | `/api/v1/bitacora` | Sin token (G4) | `bitacora.crear()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/bitacora` | Sin token (G4) | `bitacora.listar()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/bitacora/:id` | Sin token (G4) | `bitacora.obtener()` | `Management_Dashboard/auditoria.html` |
| PUT | `/api/v1/bitacora/:id` | Sin token (G4) | `bitacora.actualizar()` | `Management_Dashboard/auditoria.html` |
| DELETE | `/api/v1/bitacora/:id` | Sin token (G4) | `bitacora.eliminar()` | `Management_Dashboard/auditoria.html` |
| POST | `/api/v1/tokens-recuperacion` | Sin token (G4) | `tokensRecuperacion.crear()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/tokens-recuperacion` | Sin token (G4) | `tokensRecuperacion.listar()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/tokens-recuperacion/:id` | Sin token (G4) | `tokensRecuperacion.obtener()` | `Management_Dashboard/auditoria.html` |
| PUT | `/api/v1/tokens-recuperacion/:id` | Sin token (G4) | `tokensRecuperacion.actualizar()` | `Management_Dashboard/auditoria.html` |
| DELETE | `/api/v1/tokens-recuperacion/:id` | Sin token (G4) | `tokensRecuperacion.eliminar()` | `Management_Dashboard/auditoria.html` |
| POST | `/api/v1/tokens-revocados` | Sin token (G4) | `tokensRevocados.crear()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/tokens-revocados` | Sin token (G4) | `tokensRevocados.listar()` | `Management_Dashboard/auditoria.html` |
| GET | `/api/v1/tokens-revocados/:id` | Sin token (G4) | `tokensRevocados.obtener()` | `Management_Dashboard/auditoria.html` |
| PUT | `/api/v1/tokens-revocados/:id` | Sin token (G4) | `tokensRevocados.actualizar()` | `Management_Dashboard/auditoria.html` |
| DELETE | `/api/v1/tokens-revocados/:id` | Sin token (G4) | `tokensRevocados.eliminar()` | `Management_Dashboard/auditoria.html` |

</details>

### 7.4 Agregar un endpoint nuevo

1. Agrega una función al archivo `*.fetch.js` correspondiente.
2. Agrega una entrada en `HTML/JavaScript_Fetch/endpoint-manifest.js`.
3. Agrégalo a `core/registry.js` si es un archivo nuevo.
4. Úsalo desde una página con `data-list` o `data-action`, o impórtalo en el controlador de la página (`HTML/JavaScript_Fetch/pages/*.page.js`). Una lista nueva necesita sus `<th data-field>` y su `<template data-role="fila">` con los mismos campos; si la página muestra detalles o descarga archivos, copia también el bloque `data-templates="detalle"` y el enlace `data-role="descarga"` de otra página del panel.
5. Ejecuta `node tools/verify-coverage.mjs`.

### 7.5 Reglas del frontend

- JavaScript solo obtiene datos y escribe texto y atributos `data-*` y `aria-*`. Nunca asigna estilos ni nombres de clase, no usa temporizadores ni `innerHTML` y no tiene menús manejados por JS.
- Los menús, las pestañas y los modales son CSS puro.
- El CSS se divide en tres capas, `01_atoms`, `02_molecules` y `03_organisms`. Cada página enlaza los 38 archivos.
- Usa siempre los tokens de `CSS/01_atoms/a01-root.css`, nunca colores ni fuentes sueltos. Las reglas y el mapa de clases están en `FRONTEND/docs/design.md` (resumen del sistema de diseño en el `README.md`).

---

## 8. Verificaciones y pruebas

```bash
# backend: pruebas del módulo de clima y verificación de sintaxis
cd BACKEND
npm test
npm run lint

# frontend: los 191 endpoints tienen wrapper y pantalla
cd FRONTEND
node tools/verify-coverage.mjs

# reglas del frontend (cada comando no debe imprimir nada)
grep -R "\.style\." HTML/JavaScript_Fetch
grep -R "requestAnimationFrame\|setInterval\|setTimeout" HTML/JavaScript_Fetch
grep -R "innerHTML" HTML/JavaScript_Fetch
grep -R "fetch(" HTML/JavaScript_Fetch | grep -v "core/http.js"
grep -n "createElement\|insertRow\|insertCell" HTML/JavaScript_Fetch/core/bind.js

# cada archivo CSS se enlaza una vez
test "$(find CSS -name '*.css' | wc -l)" -eq "$(grep -c '<link rel="stylesheet"' index.html)" && echo "manifest OK"
```

Los resultados del último recorrido manual de QA están en `FRONTEND/docs/qa-checklist.md`. El sitio público y el área del cliente se verificaron en vivo. En los paneles de Administrador y Agente solo se verificó la maquetación, porque falta una prueba con cuentas reales de esos roles.

---

## 9. Solución de problemas

| Síntoma | Causa | Solución |
|---|---|---|
| La página se ve **sin estilos** (texto plano, enlaces azules) | `FRONTEND` no es la raíz web: el archivo se abrió desde el disco o la raíz del servidor es el repositorio | Usa una de las opciones de la [sección 3](#3-ejecutar-la-aplicación-web) |
| Las listas se quedan en «No se pudo cargar» o «No pudimos conectar con el servidor» | El backend no está en ejecución o corre en otro puerto | `cd BACKEND && npm start`, y revisa `APP_PORT` y `core/config.js` |
| `npm start` termina con «No se pudo conectar a la base de datos» | MySQL está detenido o `.env` está mal | Inicia MySQL y revisa los valores `DB_*` y los permisos del usuario |
| `EADDRINUSE: :::3000` | Algo ya usa el puerto 3000 (a menudo otra instancia del backend) | Detenlo (`Ctrl+C` en su terminal) o cambia `APP_PORT` (y luego actualiza `core/config.js`) |
| La consola del navegador muestra un error de módulo o de CORS con `file://` | Los módulos ES no cargan desde el disco | Sirve el sitio por HTTP (sección 3) |
| Te devuelve al inicio de sesión con «Tu sesión terminó» | El token venció o se revocó al cerrar sesión | Inicia sesión de nuevo |
| Un panel te envía a otro panel | Cada rol solo abre su propio panel | Inicia sesión con una cuenta de ese rol |
| El clima dice «Todavía no hay pronóstico para esas fechas» | El pronóstico cubre los próximos 16 días y los paquetes del seed salen en 2027 | Es lo esperado. La tarjeta muestra la fecha desde la que se puede volver a consultar |
| El clima dice que el destino no tiene coordenadas | Solo están mapeados Cartagena, Salento, San Andrés y Medellín | Agrega el lugar en `core/weather-places.js` |

---

## 10. Limitaciones conocidas y desviaciones del plan

### 10.1 Limitaciones conocidas

- **Rutas genéricas sin autenticación (G4).** Algunas rutas genéricas del backend (`/bitacora`, `/programaciones-transporte`, `/tokens-*`…) responden sin token. La interfaz solo las usa desde páginas protegidas, pero el backend debería protegerlas.
- **Sin servidor de correo.** `/auth/recuperar` imprime el token en la consola del backend (solo desarrollo). Los correos de informes y los reenvíos de notificaciones registran el intento, pero no envían nada.
- **Lista de encuestas del cliente (G12).** `GET /encuestas/pendientes` devuelve las encuestas sin categorizar de todos los clientes y no filtra por cliente, así que el área del cliente no lo usa: los clientes califican sus propias reservas a partir de los datos de *Mis reservas*.
- **Datos del cliente en el cuerpo.** `POST /reservas` y `POST /encuestas` toman `id_cliente` del cuerpo y no del token.
- **Clima.** Las rutas anidadas (`/api/paquetes-turisticos/:id/weather`, `/api/itinerarios/:id/weather`) responden 404, así que la interfaz consulta una ubicación por petición en `/api/weather`.
- **Respuestas de PQR.** `/clientes/me/pqr` no devuelve el texto de la respuesta.
- **Correcciones del backend hechas durante el trabajo del frontend** (consultas que usaban columnas inexistentes en el esquema, y el servicio estático de `FRONTEND/`): los hallazgos completos están en `FRONTEND/docs/api-contract-notes.md`.

### 10.2 Desviaciones del plan del frontend

El frontend implementa `SRS/FRONTEND_IMPLEMENTATION_PLAN.md`, con estas diferencias:

- La raíz del sitio es `FRONTEND/` (el plan la llama `FRONTEND_REAL/`).
- Las imágenes están en `img/` (minúsculas, la carpeta del usuario) y no en `IMG/`. El hero usa `Imagen_hero.png`, del usuario, en lugar de `avion.svg`.
- La paleta añade `#312378`, `#635A00` y `#F4A020` desde `img/Paleta.png`, más los cuatro tonos de apoyo OKLCH del brief Quiet Luxury (solo superficies, estados y líneas de 1 px).
- Desde 60rem los paneles ocupan una pantalla de alto: solo se desplaza el área de trabajo (sin barras fijas).
- La tarjeta del clima muestra probabilidad de lluvia, precipitación y viento. La API no devuelve humedad.
- El área del cliente no llama a `/encuestas/pendientes` (ver G12 arriba y `FRONTEND/docs/api-contract-notes.md`).

Los problemas conocidos del backend y el estado de la verificación están en `FRONTEND/docs/api-contract-notes.md` y `FRONTEND/docs/qa-checklist.md`.
