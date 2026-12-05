# Plan de implementación — Clima con Open-Meteo

## Información de la especificación

- **Spec**: `014-open-meteo`
- **Rama de feature**: `014-open-meteo`
- **Fecha de creación**: 2026-12-01
- **Estado**: Draft
- **Fuente**: `SRS/specs/014-open-meteo/spec.md`

## Resumen

Integra el clima de Open-Meteo en la API para consultar el pronóstico por coordenadas, por paquete turístico y por itinerario, sin romper cotizaciones ni reservas cuando el proveedor falle.

## Historias de usuario

- Historia 1 — Consultar el clima por coordenadas (Prioridad: P1) · HU-CLI-01
- Historia 2 — Consultar el clima de un paquete turístico (Prioridad: P1) · HU-CLI-02
- Historia 3 — Consultar el clima de un itinerario (Prioridad: P1) · HU-CLI-03
- Historia 4 — Consultar varias ubicaciones en una sola petición (Prioridad: P2) · HU-CLI-04
- Historia 5 — Gestionar el horizonte de pronóstico (Prioridad: P1) · HU-CLI-05
- Historia 6 — Reutilizar la caché y forzar actualización (Prioridad: P2) · HU-CLI-06
- Historia 7 — Degradar sin romper cotizaciones ni reservas (Prioridad: P1) · HU-CLI-07
- Historia 8 — Interpretar códigos WMO y avisos operativos (Prioridad: P1) · HU-CLI-08
- Historia 9 — Mantener la compatibilidad del CRUD de paquetes (Prioridad: P1) · HU-CLI-09
- Historia 10 — Operar la migración y cumplir la atribución (Prioridad: P2) · HU-CLI-10

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/014-open-meteo/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Destino, PaqueteTuristico (extensión), Itinerario / ActividadItinerario, PronosticoClima, UbicacionClima, DiaClima, EntradaCache, ErrorClima) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

### 3. Implementación del backend (capas)
Implementar siguiendo la arquitectura del proyecto (ruta → controlador → servicio → modelo):
- Rutas: montar endpoints bajo el prefijo definido por la spec (`/api/weather`, `/api/paquetes-turisticos/:id/weather`, `/api/itinerarios/:id/weather`) con validación de parámetros.
- Controladores: parsear entrada, delegar al servicio y responder con el formato `{ ok, data, meta/error }`.
- Servicios: aplicar reglas de negocio, validaciones y transiciones de estado descritas en la spec.
- Modelos: consultas SQL parametrizadas y manejo de restricciones de integridad.

### 4. Reglas de negocio y seguridad
Aplicar las reglas de negocio propias del módulo (validaciones, unicidad, estados, cálculos) y los controles transversales: autenticación JWT donde corresponda, autorización por permisos/rol, y registro en bitácora para operaciones sensibles.

### 5. Integración y montaje en la aplicación
Registrar las rutas del módulo en `BACKEND/src/config/app.js` siguiendo el patrón existente, verificar el arranque del servidor y la resolución correcta de rutas.

### 6. Pruebas y verificación
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/014-open-meteo/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/weather` | Clima por coordenadas | HU-CLI-01, HU-CLI-04 |
| GET | `/api/paquetes-turisticos/:id/weather` | Clima del destino del paquete | HU-CLI-02 |
| GET | `/api/itinerarios/:id/weather` | Clima del itinerario y sus paradas | HU-CLI-03 |

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `b1ddab3` | feat(014): open-meteo - cliente, normalizador, cache, destinos, coordinacion y pruebas |
| `f877731` | feat(014-open-meteo): clima con Open-Meteo |
| `86cf27b` | Update README to README.md |
| `186986d` | Rename README to README.md |
