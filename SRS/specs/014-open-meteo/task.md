# Tareas — Clima con Open-Meteo

Checklist derivado de `SRS/specs/014-open-meteo/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/014-open-meteo/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Destino**.
- [ ] Definir/validar el modelo y restricciones de **PaqueteTuristico (extensión)**.
- [ ] Definir/validar el modelo y restricciones de **Itinerario / ActividadItinerario**.
- [ ] Definir/validar el modelo y restricciones de **PronosticoClima**.
- [ ] Definir/validar el modelo y restricciones de **UbicacionClima**.
- [ ] Definir/validar el modelo y restricciones de **DiaClima**.
- [ ] Definir/validar el modelo y restricciones de **EntradaCache**.
- [ ] Definir/validar el modelo y restricciones de **ErrorClima**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar RF-CLI-01: consulta por latitud/longitud con validación de coordenadas y rango.
- [ ] Implementar/validar RF-CLI-02: consulta de clima por paquete turístico (destino/legacy).
- [ ] Implementar/validar RF-CLI-03: consulta de clima por itinerario y paradas.
- [ ] Implementar/validar RF-CLI-04: soporte multi-ubicación y límite de ubicaciones.
- [ ] Implementar/validar RF-CLI-05: horizonte de pronóstico (available/partial/unavailable).
- [ ] Implementar/validar RF-CLI-06: caché, TTL, stale y refresh.
- [ ] Implementar/validar RF-CLI-07: degradación segura ante fallos del proveedor (fallback/unavailable).
- [ ] Implementar/validar RF-CLI-08: mapeo WMO, notices y recomendaciones.
- [ ] Implementar/validar RF-CLI-09: compatibilidad del CRUD de paquetes con destino/coordenadas.
- [ ] Implementar/validar RF-CLI-10: migración/atribución/licencia Open-Meteo.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/014-open-meteo/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/014-open-meteo/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/014-open-meteo/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 1 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `weather.fetch.js`: `obtenerClima`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `index.html` (Público): Barra «Destino, Desde, Hasta, Consultar» y tarjeta del clima.
- [x] `HTML/Main/paquete-detalle.html` (Público): Clima del destino del paquete.
- [x] `HTML/Personal_Dashboard/reservar.html` (Cliente): Paso 2 «El clima en esas fechas».
- [x] `HTML/Management_Dashboard/clima.html` (Administrador): Consulta por destino o por coordenadas, casilla `refresh`.

## B4. Historias de usuario en la interfaz

- [x] HU-CLI-01 Consultar por coordenadas: Gestión › Clima.
- [x] HU-CLI-02 Clima del paquete: Ficha del paquete y Personal › Reservar.
- [ ] HU-CLI-03 Clima del itinerario: No consumido: la ruta anidada responde 404.
- [ ] HU-CLI-04 Varias ubicaciones: La interfaz consulta una ubicación por petición.
- [x] HU-CLI-05 Pronóstico no disponible: Estado `unavailable` con la fecha para volver a consultar.
- [x] HU-CLI-06 Caché y refresco: Casilla `refresh` en Gestión › Clima; caché en memoria de 10 min en el navegador.
- [x] HU-CLI-07 Error del proveedor: Estado `error` con «Reintentar»; nunca bloquea la reserva.
- [x] HU-CLI-08 Condición y recomendación: Atributo `data-weather` (despejado, nublado, niebla, llovizna, lluvia, nieve, tormenta, desconocida) y texto de aviso.
- [x] HU-CLI-09 Límites del proveedor: Solo backend.
- [x] HU-CLI-10 Atribución: Línea «Datos: Open-Meteo, licencia CC BY 4.0» en la tarjeta y en el pie.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] `core/weather-places.js` traduce los destinos (Cartagena, Salento, San Andrés, Medellín) a coordenadas.
- [x] Estados de la tarjeta: `idle`, `loading`, `ready`, `unavailable`, `unsupported`, `error`.
- [x] Solo se usa `/api/weather`; la respuesta llega con el sobre `weather` y `http.js` la normaliza.

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [ ] Verificación en vivo con una cuenta de Administrador.
- [x] Recorrido en vivo de las páginas públicas y del área del cliente.
- [ ] Pendiente: Las rutas anidadas de clima (`/api/paquetes-turisticos/:id/weather`, `/api/itinerarios/:id/weather`) no están montadas y responden 404; la interfaz usa solo `/api/weather` (HU-CLI-03 pendiente).
- [ ] Pendiente: Los campos de coordenadas son numéricos, así que no se pueden pedir varias ubicaciones a la vez (HU-CLI-04 pendiente).

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
