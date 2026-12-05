# Plan de implementación — Contratos con proveedores

## Información de la especificación

- **Spec**: `007-contratos`
- **Rama de feature**: `007-contratos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/007-contratos/spec.md`

## Resumen

Administra los contratos y acuerdos con los proveedores (vigencia, condiciones, tarifas pactadas) y sus otrosíes, para garantizar condiciones favorables de servicio y costos y asignar solo proveedores con contrato vigente. Actores: Administrador.

## Historias de usuario

- Historia 1 — Registrar un contrato con un proveedor (Prioridad: P1) · HU-41
- Historia 2 — Consultar contratos (Prioridad: P2) · HU-42
- Historia 3 — Actualizar un contrato o registrar un otrosí (Prioridad: P2) · HU-43
- Historia 4 — Recibir alertas de vencimiento de contratos (Prioridad: P3) · HU-44

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/007-contratos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Contrato, Otrosi) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/007-contratos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir registrar contratos con proveedor, fecha de inicio, fecha de fin, condiciones, valor pactado opcional y documento PDF opcional. *(RF-CON-01 · HU-41)*
- **FR-002**: El sistema DEBE validar campos obligatorios y que la fecha de fin sea posterior a la de inicio. *(RF-CON-02 · HU-41)*
- **FR-003**: El sistema DEBE impedir contratos superpuestos en el tiempo para el mismo proveedor. *(RF-CON-03 · HU-41)*
- **FR-004**: El sistema DEBE listar los contratos con proveedor, fechas y estado calculado, con filtros por proveedor, rango de fechas y estado. *(RF-CON-04 · HU-42)*
- **FR-005**: El sistema DEBE informar cuando no haya contratos que cumplan el filtro. *(RF-CON-05 · HU-42)*
- **FR-006**: El sistema DEBE permitir editar las condiciones de un contrato y registrar otrosíes numerados con fecha, descripción, nueva fecha de fin opcional y documento. *(RF-CON-06 · HU-43)*
- **FR-007**: El sistema DEBE recalcular la vigencia del contrato con el último otrosí. *(RF-CON-07 · HU-43)*
- **FR-008**: El sistema DEBE impedir otrosíes sobre contratos finalizados. *(RF-CON-08 · HU-43)*
- **FR-009**: El sistema DEBE alertar diariamente los contratos que vencen en los próximos 30 días y los vencidos con servicios en uso. *(RF-CON-09 · HU-44)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/contratos` | Registrar un contrato con un proveedor | HU-41 |
| GET | `/api/v1/contratos?page&limit&proveedor&estado&desde&hasta` | Consultar contratos | HU-42 |
| GET | `/api/v1/contratos/:id` | Consultar detalle (contratos) | HU-42 |
| PUT | `/api/v1/contratos/:id` | Actualizar un contrato o registrar un otrosí | HU-43 |
| POST | `/api/v1/contratos/:id/otrosies` | Registrar (otrosies) | HU-43 |
| GET | `/api/v1/contratos/por-vencer?dias=30` | Recibir alertas de vencimiento de contratos | HU-44 |

## Criterios de éxito

- **SC-001**: El 100 % de los contratos muestra el estado correcto según sus fechas y otrosíes.
- **SC-002**: El Administrador recibe aviso 30 días antes de cada vencimiento.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `7f234ce` | feat(007): contratos - CRUD, otrosies, alertas de vencimiento y validacion de solape |
| `b453123` | feat(007-contratos): contratos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
