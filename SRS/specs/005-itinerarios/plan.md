# Plan de implementación — Itinerarios

## Información de la especificación

- **Spec**: `005-itinerarios`
- **Rama de feature**: `005-itinerarios`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/005-itinerarios/spec.md`

## Resumen

Permite crear itinerarios detallados para cada paquete turístico, con tipo, duración, fechas, precio por persona y el programa de actividades por día y hora. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Crear un itinerario (Prioridad: P1) · HU-29
- Historia 2 — Listar itinerarios (Prioridad: P2) · HU-30
- Historia 3 — Buscar itinerarios (Prioridad: P2) · HU-31
- Historia 4 — Editar un itinerario (Prioridad: P2) · HU-32
- Historia 5 — Ver el detalle de un itinerario (Prioridad: P2) · HU-33
- Historia 6 — Cambiar el estado de un itinerario (Prioridad: P2) · HU-34
- Historia 7 — Programar las actividades día a día (Prioridad: P1) · HU-35

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/005-itinerarios/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Itinerario, ActividadItinerario) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

### 3. Implementación del backend (capas)
Implementar siguiendo la arquitectura del proyecto (ruta → controlador → servicio → modelo):
- Rutas: montar endpoints bajo `/api/v1` con el prefijo del recurso y validación de parámetros.
- Controladores: parsear entrada, delegar al servicio y responder con el formato `{ ok, data, meta/error }`.
- Servicios: aplicar reglas de negocio, validaciones y transiciones de estado descritas en la spec.
- Modelos: consultas SQL parametrizadas y manejo de restricciones de integridad.

### 4. Reglas de negocio y seguridad
Aplicar las reglas de negocio propias del módulo (validaciones, unicidad, estados, cálculos) y los controles transversales: autenticación JWT donde corresponda, autorización por permisos/rol, y registro en bitácora para operaciones sensibles.

### 5. Integración y montaje en la aplicación
Registrar las rutas del módulo en `BACKEND/src/config/app.js` siguiendo el patrón existente, verificar el arranque del servidor y la resolución correcta de rutas.

### 6. Pruebas y verificación
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/005-itinerarios/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir crear itinerarios asociados a un paquete con nombre (≤100, sin HTML), descripción (≤500), tipo, actividades (mínimo una), duración (1–30 días), fechas, precio por persona y estado. *(RF-ITI-01 · HU-29)*
- **FR-002**: El sistema DEBE validar que la duración coincida con el rango de fechas y que este quede dentro de las fechas del paquete. *(RF-ITI-02 · HU-29)*
- **FR-003**: El sistema DEBE mostrar confirmación al guardar y llevar al listado o a la edición del itinerario. *(RF-ITI-03 · HU-29)*
- **FR-004**: El sistema DEBE listar los itinerarios con nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados y filtrables por paquete y estado. *(RF-ITI-04 · HU-30)*
- **FR-005**: El sistema DEBE buscar itinerarios por palabras clave en nombre y destino del paquete y mostrar un mensaje cuando no haya resultados. *(RF-ITI-05 · HU-31)*
- **FR-006**: El sistema DEBE permitir editar un itinerario con el formulario precargado y las validaciones de la creación. *(RF-ITI-06 · HU-32)*
- **FR-007**: El sistema DEBE permitir cancelar la edición sin guardar. *(RF-ITI-07 · HU-32)*
- **FR-008**: El sistema DEBE mostrar el detalle del itinerario con las actividades agrupadas por día, horario y lugar. *(RF-ITI-08 · HU-33)*
- **FR-009**: El sistema DEBE mostrar a los clientes solo itinerarios activos de paquetes publicados. *(RF-ITI-09 · HU-33)*
- **FR-010**: El sistema DEBE permitir cambiar el estado de un itinerario con confirmación y reflejarlo de inmediato en listados y catálogo. *(RF-ITI-10 · HU-34)*
- **FR-011**: El sistema DEBE exigir actividades en todos los días para activar un itinerario. *(RF-ITI-11 · HU-34)*
- **FR-012**: El sistema DEBE permitir registrar, editar y eliminar actividades del itinerario con día, hora de inicio, hora de fin, actividad, lugar y servicio de proveedor opcional. *(RF-ITI-12 · HU-35)*
- **FR-013**: El sistema DEBE impedir actividades superpuestas en el mismo día y días fuera de la duración del itinerario. *(RF-ITI-13 · HU-35)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/paquetes/:id/itinerarios` | Crear un itinerario | HU-29 |
| GET | `/api/v1/itinerarios?page&limit&paquete&estado` | Listar itinerarios | HU-30 |
| GET | `/api/v1/itinerarios?q` | Buscar itinerarios | HU-31 |
| PUT | `/api/v1/itinerarios/:id` | Editar un itinerario | HU-32 |
| GET | `/api/v1/itinerarios/:id` | Ver el detalle de un itinerario | HU-33 |
| PATCH | `/api/v1/itinerarios/:id/estado` | Cambiar el estado de un itinerario | HU-34 |
| POST | `/api/v1/itinerarios/:id/actividades` | Programar las actividades día a día | HU-35 |
| PUT | `/api/v1/actividades-itinerario/:id` | Actualizar (actividades itinerario) | HU-35 |
| DELETE | `/api/v1/actividades-itinerario/:id` | Inactivar (eliminación lógica) | HU-35 |

## Criterios de éxito

- **SC-001**: El cliente ve el itinerario día a día de cualquier paquete publicado.
- **SC-002**: El 100 % de los itinerarios activos tiene al menos una actividad por día.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `b0bf5fb` | feat(005): itinerarios - CRUD, estado, actividades con validacion de solape |
| `82384ff` | feat(005-itinerarios): itinerarios |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
