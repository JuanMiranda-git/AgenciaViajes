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

## API v1 — Especificaciones implementadas (13 módulos)

Todas las rutas de negocio se montan bajo **`/api/v1`** (ver `BACKEND/src/config/app.js:58`).
Los endpoints públicos (sin autenticación) son: `/api/v1/auth/*`, `/api/v1/catalogo/*`.
El resto requieren **JWT Bearer Token** y permiso sobre el módulo correspondiente.

### Formato de respuesta unificado

```json
{ "ok": true, "data": ..., "meta": { "page": 1, "limit": 10, "total": 100, "devueltos": 10 } }
```
Errores:
```json
{ "ok": false, "error": { "code": "VALIDACION|CONFLICTO|NO_ENCONTRADO|NO_AUTORIZADO|PROHIBIDO|TASA_EXCEDIDA", "message": "...", "details": null } }
```

### Autenticación (Spec 003 — `/api/v1/auth`)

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

### 001 Roles y permisos (`/api/v1/roles`)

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

### 002 Gestión de usuarios (`/api/v1/usuarios`)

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

### 004 Paquetes turísticos (`/api/v1/paquetes`)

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

### Catálogo Público (`/api/v1/catalogo`) — Sin autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax` | Listar paquetes publicados con filtros |
| GET | `/api/v1/catalogo/paquetes/:id` | Detalle público (servicios + itinerarios activos) |
| GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | Cupos disponibles (capacidad - reservas activas) |

---

### 005 Itinerarios (`/api/v1/itinerarios`)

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

### 006 Proveedores (`/api/v1/proveedores`)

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

### 007 Contratos (`/api/v1/contratos`)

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

### 008 Transporte (`/api/v1/transportes`)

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

### 009 Reservas (`/api/v1/reservas`)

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

### 010 Notificaciones (`/api/v1/notificaciones`, `/api/v1/envios-notificacion`)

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

### 011 Ventas y Pagos (`/api/v1/ventas`)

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

### 012 CRM — Clientes (`/api/v1/clientes`, `/api/v1/pqr`, `/api/v1/categorias-interes`)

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

### 013 Desempeño (`/api/v1/desempeno`, `/api/v1/encuestas`, `/api/v1/reportes`, `/api/v1/indicadores`)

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

---

### Resumen de códigos de estado HTTP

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

### Variables de entorno relevantes (`BACKEND/.env`)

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

# Open-Meteo (documentado al final)
OPEN_METEO_BASE_URL=https://api.open-meteo.com/v1/forecast
WEATHER_CACHE_TTL_MS=7200000
```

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
