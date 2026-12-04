# Specs de spec-kit — Sistema de Gestión de Operaciones Turísticas

Una spec por módulo, generadas desde `SRS-Agencia_Viajes-v2.0.md` y `historias-usuario-Agencia_Viajes.md` (2026-11-21). Cada carpeta corresponde a una rama de spec-kit (`NNN-modulo`).

## Cómo usarlas con GitHub spec-kit

1. Inicialice spec-kit en el repositorio del proyecto: `specify init . --ai <agente>` (o `uvx --from git+https://github.com/github/spec-kit.git specify init .`).
2. Copie `../constitution.md` en `.specify/memory/constitution.md` (o pásele su contenido a `/speckit.constitution`).
3. Copie esta carpeta `specs/` en la raíz del repositorio. Para cada módulo cree la rama con el mismo nombre de la carpeta: `git checkout -b 001-...`.
4. En la rama del módulo: `/speckit.clarify` (si hay `[NEEDS CLARIFICATION]`) → `/speckit.plan` → `/speckit.tasks` → `/speckit.analyze` → `/speckit.implement`.
5. No use `/speckit.specify` para reescribir estas specs: si algo cambia, edítelas a mano y registre el cambio en el SRS (los IDs `RF-` son la trazabilidad).

## Índice y orden sugerido

El orden sigue las dependencias: primero seguridad y datos maestros, luego operación, al final reportes. Dentro de cada spec, las historias P1 forman el MVP del módulo.

| Spec | Módulo | Prioridad | Historias | P1 / P2 / P3 | Puntos | Depende de |
|---|---|---|---|---|---|---|
| [`001-roles-permisos`](001-roles-permisos/spec.md) | Roles y permisos | Alta | 8 | 4 / 4 / 0 | 16 | — |
| [`002-gestion-usuarios`](002-gestion-usuarios/spec.md) | Gestión de usuarios | Alta | 7 | 3 / 3 / 1 | 14 | 001-roles-permisos |
| [`003-gestion-acceso`](003-gestion-acceso/spec.md) | Gestión de acceso | Alta | 5 | 5 / 0 / 0 | 11 | 002-gestion-usuarios |
| [`004-paquetes-turisticos`](004-paquetes-turisticos/spec.md) | Paquetes turísticos | Alta | 8 | 6 / 2 / 0 | 24 | 001-roles-permisos |
| [`005-itinerarios`](005-itinerarios/spec.md) | Itinerarios | Alta | 7 | 2 / 5 / 0 | 20 | 004-paquetes-turisticos |
| [`006-proveedores`](006-proveedores/spec.md) | Proveedores | Alta | 5 | 2 / 3 / 0 | 12 | 001-roles-permisos |
| [`007-contratos`](007-contratos/spec.md) | Contratos con proveedores | Alta | 4 | 1 / 2 / 1 | 10 | 006-proveedores |
| [`008-transporte`](008-transporte/spec.md) | Transporte | Alta | 5 | 4 / 1 / 0 | 13 | 006-proveedores, 007-contratos, 004-paquetes-turisticos |
| [`009-reservas`](009-reservas/spec.md) | Reservas | Alta | 5 | 3 / 2 / 0 | 26 | 004-paquetes-turisticos, 008-transporte |
| [`010-notificaciones`](010-notificaciones/spec.md) | Confirmaciones y notificaciones automáticas | Alta | 4 | 1 / 3 / 0 | 13 | 009-reservas |
| [`011-ventas-pagos`](011-ventas-pagos/spec.md) | Ventas y pagos | Alta | 4 | 2 / 2 / 0 | 11 | 009-reservas |
| [`012-crm-clientes`](012-crm-clientes/spec.md) | Relación con clientes (CRM) | Media | 6 | 1 / 5 / 0 | 17 | 002-gestion-usuarios, 009-reservas |
| [`013-desempeno`](013-desempeno/spec.md) | Medición del desempeño | Media | 5 | 0 / 4 / 1 | 21 | 009-reservas, 011-ventas-pagos |

