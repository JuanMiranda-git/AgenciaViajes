# Plan de implementación — Transporte

## Información de la especificación

- **Spec**: `008-transporte`
- **Rama de feature**: `008-transporte`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/008-transporte/spec.md`

## Resumen

Gestiona los medios de transporte de los proveedores (tipo de vehículo, capacidad, disponibilidad) y su programación para los paquetes, validando que el proveedor esté activo y con contrato vigente. Actores: Administrador.

## Historias de usuario

- Historia 1 — Registrar un transporte (Prioridad: P1) · HU-45
- Historia 2 — Consultar transportes (Prioridad: P1) · HU-46
- Historia 3 — Validar el contrato de los proveedores de transporte (Prioridad: P1) · HU-47
- Historia 4 — Actualizar o inactivar un transporte (Prioridad: P2) · HU-48
- Historia 5 — Programar el transporte de un paquete (Prioridad: P1) · HU-49

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/008-transporte/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Transporte, ProgramacionTransporte) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/008-transporte/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir registrar transportes con proveedor, tipo de vehículo, placa o código, capacidad y disponibilidad. *(RF-TRA-01 · HU-45)*
- **FR-002**: El sistema DEBE validar campos obligatorios y la unicidad de la placa por proveedor. *(RF-TRA-02 · HU-45)*
- **FR-003**: El sistema DEBE permitir registrar transportes solo para proveedores activos con contrato en ejecución. *(RF-TRA-03 · HU-45)*
- **FR-004**: El sistema DEBE listar los transportes con proveedor, tipo, placa, capacidad, disponibilidad y paquetes asignados, con filtros por tipo, disponibilidad, proveedor y paquete. *(RF-TRA-04 · HU-46)*
- **FR-005**: El sistema DEBE mostrar el detalle de un transporte con sus programaciones. *(RF-TRA-05 · HU-46)*
- **FR-006**: El sistema DEBE listar los proveedores de transporte con el estado de su contrato y la fecha de vencimiento, filtrables por estado del contrato. *(RF-TRA-06 · HU-47)*
- **FR-007**: El sistema DEBE indicar que un proveedor sin contrato vigente no está disponible para asignaciones y bloquearlas. *(RF-TRA-07 · HU-47)*
- **FR-008**: El sistema DEBE permitir editar los datos y la disponibilidad de un transporte, sin reducir la capacidad por debajo de los cupos asignados. *(RF-TRA-08 · HU-48)*
- **FR-009**: El sistema DEBE permitir inactivar transportes sin programaciones futuras. *(RF-TRA-09 · HU-48)*
- **FR-010**: El sistema DEBE permitir programar transportes para un paquete con fecha y hora de salida, punto de encuentro, fecha de regreso y cupos. *(RF-TRA-10 · HU-49)*
- **FR-011**: El sistema DEBE impedir programaciones que se crucen para el mismo transporte o que queden fuera del contrato vigente del proveedor. *(RF-TRA-11 · HU-49)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/transportes` | Registrar un transporte | HU-45 |
| GET | `/api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete` | Consultar transportes | HU-46 |
| GET | `/api/v1/transportes/:id` | Consultar detalle (transportes) | HU-46 |
| GET | `/api/v1/proveedores?tipo=transporte&contrato=vigente | no_vigente` | Validar el contrato de los proveedores de transporte |
| PUT | `/api/v1/transportes/:id` | Actualizar o inactivar un transporte | HU-48 |
| DELETE | `/api/v1/transportes/:id` | (inactivación lógica) | HU-48 |
| POST | `/api/v1/paquetes/:id/transportes` | Programar el transporte de un paquete | HU-49 |
| GET | `/api/v1/paquetes/:id/transportes` | Listar o consultar transportes | HU-49 |

## Criterios de éxito

- **SC-001**: El 100 % de los transportes programados pertenece a proveedores con contrato vigente en la fecha del servicio.
- **SC-002**: El Administrador encuentra un transporte disponible para una fecha en menos de 30 segundos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `6c192ac` | feat(008): transporte - CRUD, programaciones, validacion de contrato y capacidad |
| `ebee1ca` | feat(008-transporte): transporte |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
