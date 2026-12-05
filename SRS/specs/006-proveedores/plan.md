# Plan de implementación — Proveedores

## Información de la especificación

- **Spec**: `006-proveedores`
- **Rama de feature**: `006-proveedores`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/006-proveedores/spec.md`

## Resumen

Centraliza la información de hoteles, aerolíneas, empresas de transporte, guías turísticos y otros proveedores, y los servicios que ofrecen, para controlar las relaciones comerciales. Actores: Administrador.

## Historias de usuario

- Historia 1 — Registrar un proveedor (Prioridad: P1) · HU-36
- Historia 2 — Consultar proveedores (Prioridad: P1) · HU-37
- Historia 3 — Actualizar un proveedor (Prioridad: P2) · HU-38
- Historia 4 — Cambiar el estado de un proveedor (Prioridad: P2) · HU-39
- Historia 5 — Registrar los servicios de un proveedor (Prioridad: P2) · HU-40

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/006-proveedores/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Proveedor, ServicioProveedor) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/006-proveedores/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir registrar proveedores con nombre, NIT, tipo, RNT opcional, contacto, teléfono, correo, dirección y ciudad. *(RF-PRO-01 · HU-36)*
- **FR-002**: El sistema DEBE validar los campos obligatorios y la unicidad del NIT. *(RF-PRO-02 · HU-36)*
- **FR-003**: El sistema DEBE confirmar el registro con un mensaje. *(RF-PRO-03 · HU-36)*
- **FR-004**: El sistema DEBE listar los proveedores con nombre, tipo, contacto, estado y estado del contrato, con búsqueda por nombre o NIT y filtros por tipo y estado. *(RF-PRO-04 · HU-37)*
- **FR-005**: El sistema DEBE informar cuando no haya proveedores disponibles con los filtros aplicados. *(RF-PRO-05 · HU-37)*
- **FR-006**: El sistema DEBE mostrar el detalle del proveedor con sus servicios, contratos y transportes. *(RF-PRO-06 · HU-37)*
- **FR-007**: El sistema DEBE permitir editar los datos de un proveedor con las validaciones del registro. *(RF-PRO-07 · HU-38)*
- **FR-008**: El sistema DEBE confirmar la actualización con un mensaje. *(RF-PRO-08 · HU-38)*
- **FR-009**: El sistema DEBE permitir cambiar el estado de un proveedor con confirmación. *(RF-PRO-09 · HU-39)*
- **FR-010**: El sistema DEBE impedir inactivar proveedores con servicios en paquetes publicados o transportes programados futuros. *(RF-PRO-10 · HU-39)*
- **FR-011**: El sistema DEBE permitir registrar, editar e inactivar servicios de un proveedor con nombre, tipo, tarifa y unidad. *(RF-PRO-11 · HU-40)*
- **FR-012**: El sistema DEBE ofrecer para los paquetes solo servicios activos de proveedores activos. *(RF-PRO-12 · HU-40)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/proveedores` | Registrar un proveedor | HU-36 |
| GET | `/api/v1/proveedores?page&limit&q&tipo&estado` | Consultar proveedores | HU-37 |
| GET | `/api/v1/proveedores/:id` | Consultar detalle (proveedores) | HU-37 |
| PUT | `/api/v1/proveedores/:id` | Actualizar un proveedor | HU-38 |
| PATCH | `/api/v1/proveedores/:id/estado` | Cambiar el estado de un proveedor | HU-39 |
| DELETE | `/api/v1/proveedores/:id` | (inactivación lógica) | HU-39 |
| GET | `/api/v1/proveedores/:id/servicios` | Registrar los servicios de un proveedor | HU-40 |
| POST | `/api/v1/proveedores/:id/servicios` | Registrar (servicios) | HU-40 |
| PUT | `/api/v1/servicios-proveedor/:id` | Actualizar (servicios proveedor) | HU-40 |

## Criterios de éxito

- **SC-001**: El Administrador registra un proveedor con sus servicios en menos de 3 minutos.
- **SC-002**: El 100 % de las asignaciones a paquetes usa proveedores activos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `fca17db` | feat(006): proveedores - CRUD, NIT unico, servicios y bloqueo por paquetes publicados |
| `953ebf3` | feat(006-proveedores): proveedores |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
