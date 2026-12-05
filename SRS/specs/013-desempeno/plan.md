# Plan de implementación — Medición del desempeño

## Información de la especificación

- **Spec**: `013-desempeno`
- **Rama de feature**: `013-desempeno`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/013-desempeno/spec.md`

## Resumen

Recopila la retroalimentación de los clientes y genera reportes e indicadores sobre paquetes, itinerarios, transporte, reservas y ventas, para decidir precios, promociones y mejoras del servicio. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Recopilar la retroalimentación de los viajes (Prioridad: P2) · HU-69
- Historia 2 — Analizar la retroalimentación (Prioridad: P3) · HU-70
- Historia 3 — Generar informes personalizados (Prioridad: P2) · HU-71
- Historia 4 — Generar reportes de reservas e ingresos (Prioridad: P2) · HU-72
- Historia 5 — Consultar el tablero de indicadores (Prioridad: P2) · HU-73

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/013-desempeno/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Encuesta) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/013-desempeno/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE invitar a una encuesta de satisfacción a los clientes de reservas finalizadas, con calificaciones de 1 a 5 por aspecto y comentario. *(RF-DES-01 · HU-69)*
- **FR-002**: El sistema DEBE permitir responder de forma anónima o identificada, una sola vez por reserva. *(RF-DES-02 · HU-69)*
- **FR-003**: El sistema DEBE proteger la confidencialidad de la retroalimentación mostrando los datos del cliente solo cuando no es anónima. *(RF-DES-03 · HU-69)*
- **FR-004**: El sistema DEBE mostrar el promedio de calificaciones por aspecto, paquete y proveedor y su evolución mensual en gráficos. *(RF-DES-04 · HU-70)*
- **FR-005**: El sistema DEBE permitir categorizar los comentarios y filtrarlos por categoría. *(RF-DES-05 · HU-70)*
- **FR-006**: El sistema DEBE resaltar como área de mejora los aspectos con promedio inferior a 3. *(RF-DES-06 · HU-70)*
- **FR-007**: El sistema DEBE generar informes personalizados por periodo y paquetes con métricas seleccionables (reservas, ocupación, ingresos, calificación, uso de transporte) y recomendaciones escritas. *(RF-DES-07 · HU-71)*
- **FR-008**: El sistema DEBE exportar los informes a PDF y Excel. *(RF-DES-08 · HU-71)*
- **FR-009**: El sistema DEBE enviar los informes por correo a los destinatarios indicados. *(RF-DES-09 · HU-71)*
- **FR-010**: El sistema DEBE generar reportes diarios y semanales de reservas confirmadas, ingresos y cancelaciones. *(RF-DES-10 · HU-72)*
- **FR-011**: El sistema DEBE generar el reporte de uso por proveedor (reservas y pasajeros) en un periodo. *(RF-DES-11 · HU-72)*
- **FR-012**: El sistema DEBE exportar los reportes a PDF, Excel y CSV. *(RF-DES-12 · HU-72)*
- **FR-013**: El sistema DEBE mostrar un tablero con reservas, ingresos comparados con el periodo anterior, ocupación de cupos, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer. *(RF-DES-13 · HU-73)*
- **FR-014**: El sistema DEBE recalcular los indicadores según el periodo seleccionado. *(RF-DES-14 · HU-73)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/encuestas` | Recopilar la retroalimentación de los viajes | HU-69 |
| GET | `/api/v1/encuestas/pendientes` | Listar o consultar pendientes | HU-69 |
| GET | `/api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor` | Analizar la retroalimentación | HU-70 |
| PATCH | `/api/v1/encuestas/:id/categoria` | Actualizar categoria | HU-70 |
| POST | `/api/v1/desempeno/informes` | Generar informes personalizados | HU-71 |
| GET | `/api/v1/desempeno/informes/:id?formato` | Consultar detalle (informes) | HU-71 |
| POST | `/api/v1/desempeno/informes/:id/envio` | Registrar (envio) | HU-71 |
| GET | `/api/v1/reportes/reservas?periodo&desde&hasta&formato` | Generar reportes de reservas e ingresos | HU-72 |
| GET | `/api/v1/reportes/proveedores?desde&hasta&formato` | Listar o consultar proveedores | HU-72 |
| GET | `/api/v1/indicadores?periodo` | Consultar el tablero de indicadores | HU-73 |

## Criterios de éxito

- **SC-001**: El 100 % de las reservas finalizadas recibe la invitación a la encuesta.
- **SC-002**: El Administrador genera y envía un informe personalizado en menos de 3 minutos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `63ca0a2` | feat(013): desempeno - encuestas, retroalimentacion, informes, reportes e indicadores |
| `51409c6` | feat(013-desempeno): desempeno |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
