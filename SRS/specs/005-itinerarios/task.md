# Tareas — Itinerarios

Checklist derivado de `SRS/specs/005-itinerarios/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/005-itinerarios/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Itinerario**.
- [ ] Definir/validar el modelo y restricciones de **ActividadItinerario**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir crear itinerarios asociados a un paquete con nombre (≤100, sin HTML), descripción (≤500), tipo, actividades (mín...
- [ ] Implementar/validar FR-002: El sistema DEBE validar que la duración coincida con el rango de fechas y que este quede dentro de las fechas del paquete. *(RF-ITI-02 · ...
- [ ] Implementar/validar FR-003: El sistema DEBE mostrar confirmación al guardar y llevar al listado o a la edición del itinerario. *(RF-ITI-03 · HU-29)*
- [ ] Implementar/validar FR-004: El sistema DEBE listar los itinerarios con nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados y filtrable...
- [ ] Implementar/validar FR-005: El sistema DEBE buscar itinerarios por palabras clave en nombre y destino del paquete y mostrar un mensaje cuando no haya resultados. *(R...
- [ ] Implementar/validar FR-006: El sistema DEBE permitir editar un itinerario con el formulario precargado y las validaciones de la creación. *(RF-ITI-06 · HU-32)*
- [ ] Implementar/validar FR-007: El sistema DEBE permitir cancelar la edición sin guardar. *(RF-ITI-07 · HU-32)*
- [ ] Implementar/validar FR-008: El sistema DEBE mostrar el detalle del itinerario con las actividades agrupadas por día, horario y lugar. *(RF-ITI-08 · HU-33)*
- [ ] Implementar/validar FR-009: El sistema DEBE mostrar a los clientes solo itinerarios activos de paquetes publicados. *(RF-ITI-09 · HU-33)*
- [ ] Implementar/validar FR-010: El sistema DEBE permitir cambiar el estado de un itinerario con confirmación y reflejarlo de inmediato en listados y catálogo. *(RF-ITI-1...
- [ ] Implementar/validar FR-011: El sistema DEBE exigir actividades en todos los días para activar un itinerario. *(RF-ITI-11 · HU-34)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir registrar, editar y eliminar actividades del itinerario con día, hora de inicio, hora de fin, actividad, lugar y...
- [ ] Implementar/validar los requerimientos funcionales restantes (1 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/005-itinerarios/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
