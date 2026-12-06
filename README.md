# Agencia de Viajes (Tours Out Here) — Backend y Frontend

API REST y sitio web para la operación de una agencia de viajes: catálogo de paquetes e
itinerarios, clientes, reservas, ventas, pagos, proveedores, contratos,
notificaciones, PQR y consulta de clima mediante Open-Meteo.

Tours Out Here es un sistema para una agencia de viajes. Tiene tres partes:

| Parte | Carpeta | Qué es |
|---|---|---|
| Base de datos | `Parametrizacion/` | Esquema MySQL (`agencia_viajes.sql`), el usuario de la base de datos (`admin.sql`) y datos de ejemplo (`seed.sql`) |
| Backend | `BACKEND/` | API REST con Node.js 24 + Express 5 sobre MySQL. También hace de proxy del servicio de clima (Open-Meteo) y puede servir el frontend |
| Frontend | `FRONTEND/` | Sitio estático HTML5 + CSS3. JavaScript (módulos ES) se usa solo para llamar a la API y escribir los resultados en la página. No hay framework, ni paso de compilación, ni CDN |

Otras carpetas: `SRS/` (requisitos, especificaciones y el plan del frontend `FRONTEND_IMPLEMENTATION_PLAN.md`) y `Pruebas/` (planes de prueba de la API por especificación).

**Repositorio oficial:** [github.com/JuanMiranda-git/AgenciaViajes](https://github.com/JuanMiranda-git/AgenciaViajes). El repositorio se llamaba antes `AgenciaViajesBACKEND`; el nombre actual refleja que el proyecto ahora incluye backend y frontend.

> **Cómo está organizada la documentación.** Toda la información está en dos archivos:
>
> - **`README.md`** (este archivo): visión general del proyecto y de su contenido.
> - **`PROJECT_GUIDE.md`**: instalación, ejecución, uso de la aplicación web, la referencia completa de la API (rutas, parámetros, formatos de respuesta, CRUD), el módulo Open-Meteo, cómo consume el frontend cada endpoint, verificaciones, solución de problemas y limitaciones.

---

## Contenido

1. [Tecnologías](#1-tecnologías)
2. [Backend: visión general](#2-backend-visión-general)
3. [Frontend: visión general](#3-frontend-visión-general)
4. [Módulos implementados](#4-módulos-implementados)
5. [Estructura del repositorio](#5-estructura-del-repositorio)
6. [Sistema de diseño](#6-sistema-de-diseño)
7. [Cómo empezar](#7-cómo-empezar)
8. [Documentación relacionada](#8-documentación-relacionada)
9. [Atribución](#9-atribución)

---

## 1. Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | Node.js >= 24, Express 5, `mysql2/promise`, CommonJS, `dotenv`, `cors`, `morgan` y `node:test` + `node:assert/strict`. No se añadieron dependencias para el clima: se usa `fetch` nativo y caché en memoria |
| Frontend | HTML5, CSS3 y JavaScript con módulos ES nativos. No hay framework, dependencias npm ni paso de compilación. En total son 43 páginas, 38 hojas CSS y 40 wrappers de API |
| Base de datos | MySQL o MariaDB |

## 2. Backend: visión general

El proyecto es un backend Node.js/Express que expone una API JSON sobre MySQL.
Cada recurso tiene su propia ruta bajo `/api/<recurso>` y sigue el patrón
controlador → servicio → modelo. La lógica de clima está aislada en
`BACKEND/open_meteo/`; `BACKEND/src/` conserva la aplicación original y solo
recibe el *wiring* de rutas y los ajustes mínimos de compatibilidad del CRUD de
paquetes.

### Clima (Open-Meteo)

La integración de clima vive en `BACKEND/open_meteo/`. La documentación
completa —endpoints, estados, caché, migraciones, variables de entorno y
ejemplos `curl`— está en `PROJECT_GUIDE.md`, sección 6,
«Módulo Open-Meteo».

## 3. Frontend: visión general

El frontend es un sitio web estático que consume la API del backend. Tiene tres áreas privadas, una por rol, y un sitio público:

| Área | Carpeta | Rol | Para qué sirve |
|---|---|---|---|
| Sitio público | `index.html`, `HTML/Main/` | Visitante | Portada, catálogo con filtros, ficha del paquete con disponibilidad y clima, nosotros, proveedores y PQR |
| Acceso | `HTML/Login/` | Visitante | Iniciar sesión, registrarse, recuperar y restablecer la contraseña |
| Área del cliente | `HTML/Personal_Dashboard/` | Cliente | Resumen, perfil, reservar en 3 pasos, mis reservas, PQR y encuestas |
| Panel de gestión | `HTML/Management_Dashboard/` | Administrador | 18 pantallas: un módulo por especificación, resumen, perfil, clima y una consola que ejecuta cualquiera de las 191 operaciones |
| Panel del agente | `HTML/Worker_Dashboard/` | Agente de viajes | Agenda, clientes, reservas, ventas, notificaciones y desempeño en solo lectura |

## 4. Módulos implementados

Cada carpeta de `SRS/specs/` tiene en `plan.md` y `task.md` una **PARTE A — BACKEND** y una **PARTE B — FRONTEND** con sus pantallas, operaciones y checklist.

| Spec | Pantallas principales | Operaciones |
|---|---|---|
| 001 Roles y permisos | Gestión › Roles y permisos | 18 |
| 002 Gestión de usuarios | Gestión › Usuarios, Auditoría, Perfil | 11 |
| 003 Gestión de acceso | Login (4 páginas), guardas de las áreas privadas, Auditoría | 15 |
| 004 Paquetes turísticos | Gestión › Paquetes; portada, catálogo, paquetes y ficha | 15 |
| 005 Itinerarios | Gestión › Itinerarios y Paquetes; ficha; agenda del agente | 8 |
| 006 Proveedores | Gestión › Proveedores | 9 |
| 007 Contratos | Gestión › Contratos y Resumen | 16 |
| 008 Transporte | Gestión › Transporte y Paquetes; agenda del agente | 12 |
| 009 Reservas | Cliente › Reservar y Mis reservas; Gestión › Reservas; Agente › Reservas | 13 |
| 010 Notificaciones | Gestión › Notificaciones; Agente › Notificaciones | 21 |
| 011 Ventas y pagos | Gestión › Ventas y pagos; Agente › Ventas | 11 |
| 012 CRM de clientes | Gestión › Clientes y PQR; Cliente › Perfil y PQR; PQR pública | 26 |
| 013 Desempeño | Cliente › Encuestas; Gestión › Desempeño y Resumen; Agente › Desempeño | 15 |
| 014 Clima (Open-Meteo) | Portada, ficha del paquete, paso 2 de la reserva, Gestión › Clima | 1 |
| **Total** | | **191** |

El detalle endpoint por endpoint está en `PROJECT_GUIDE.md` (secciones 5 y 7) y en `FRONTEND/docs/endpoint-coverage.md`.

## 5. Estructura del repositorio

```text
AgenciaViajes/
├── README.md                         visión general (este documento)
├── PROJECT_GUIDE.md                  guía de instalación, uso y referencia de la API (backend + frontend)
├── Parametrizacion/                  agencia_viajes.sql, admin.sql, seed.sql
├── SRS/                              documentación de requisitos
│   ├── specs/                        14 especificaciones (spec.md, plan.md, task.md)
│   ├── open-meteo-v3.md              decisiones v3 del módulo de clima
│   └── FRONTEND_IMPLEMENTATION_PLAN.md  especificación del frontend
├── Pruebas/                          planes de prueba de la API por especificación
├── BACKEND/
│   ├── .env / .env.example           configuración
│   ├── package.json                  npm start | npm run dev | npm test
│   ├── package-lock.json
│   ├── node_modules/
│   ├── open_meteo/                   módulo de clima (/api/weather), documentado en PROJECT_GUIDE.md
│   └── src/                          API existente: rutas, controladores, servicios y modelos
│       ├── index.js                  punto de entrada: comprueba la BD y escucha en APP_PORT
│       ├── config/app.js             app Express: routers /api/v1, /api/weather, FRONTEND estático
│       └── routes/ controllers/ services/ models/ middlewares/ utils/
└── FRONTEND/                         ← raíz web
    ├── index.html                    portada (hero, clima, próximas salidas)
    ├── CSS/
    │   ├── 01_atoms/                 10 archivos; a01-root.css guarda todos los tokens de diseño y los @font-face
    │   ├── 02_molecules/             15 archivos
    │   └── 03_organisms/             13 archivos
    ├── HTML/
    │   ├── Main/                     sitio público (6 páginas): catálogo, paquetes, detalle, nosotros, proveedores, PQR
    │   ├── Login/                    acceso (4 páginas): login, registro, recuperar, restablecer
    │   ├── Management_Dashboard/     Administrador: 18 páginas, incluidas clima y api-console
    │   ├── Personal_Dashboard/       Cliente (6): resumen, perfil, reservas, PQR, encuestas, reservar
    │   ├── Worker_Dashboard/         Agente de viajes: 8 páginas de solo lectura
    │   └── JavaScript_Fetch/
    │       ├── <recurso>.fetch.js    40 wrappers, uno por recurso de la API
    │       ├── endpoint-manifest.js  las 191 operaciones (método, ruta, acceso, wrapper, pantalla)
    │       ├── core/                 http (el único fetch), sesión, guardas, binder, formato, clima
    │       └── pages/                un controlador por página o grupo de páginas, más las tres guardas de rol
    ├── img/  fonts/                  imágenes del usuario (copias optimizadas en img/optimizadas) y tipografías locales (woff2)
    ├── tools/verify-coverage.mjs     comprueba que las 191 operaciones tienen wrapper y pantalla
    └── docs/                         diseño, notas del contrato de la API, cobertura de endpoints, checklist de QA
```

No hay `package.json` en la raíz: todos los comandos npm se ejecutan desde
`BACKEND/`.

## 6. Sistema de diseño

El estilo es **Quiet Luxury con un toque de revista de viajes**: mucho espacio en blanco, una rejilla editorial de 12 columnas con divisiones asimétricas, un contenedor limitado a 1320 px, superficies sólidas y mate, marcos de foto cuadrados (4:5, 16:9, 21:9), controles de 2 px, líneas finas de 1 px en lugar de sombras o cajas, filas tipo ficha técnica, numeración estructural («01 / 05») y transiciones de color lentas de 250 a 350 ms. Usa Playfair Display para los títulos y EB Garamond para el texto, servidas en local.

- **Tokens.** Todos los colores, tipografías, espacios, radios y tiempos de movimiento están en `CSS/01_atoms/a01-root.css`. Los colores de marca son medianoche `#000338`, índigo `#2000B8` y `#312378`, oro `#B8A200` y oliva `#635A00`, más cuatro tonos de apoyo (medianoche, medianoche profunda, oro oscuro, oro profundo) que complementan la paleta de marca.
- **Capas.** Hay tres: `01_atoms`, `02_molecules` y `03_organisms`. Las 38 hojas se enlazan en el mismo orden en todas las páginas.
- **Interacción sin JavaScript.** Los menús son `<details>`, las pestañas son radios y los modales usan `:target`. Todo respeta `prefers-reduced-motion`.
- **Documentación.** `FRONTEND/docs/design.md` explica los principios, los tokens, el mapa de clases y la revisión con Hallmark.

## 7. Cómo empezar

Todos los pasos están en `PROJECT_GUIDE.md`:

| Quiero… | Sección de `PROJECT_GUIDE.md` |
|---|---|
| Ver qué necesito instalar | 1. Requisitos |
| Crear la base de datos y configurar `.env` | 2. Instalación por primera vez |
| Arrancar el backend y abrir el sitio (4 opciones) | 3. Ejecutar la aplicación web |
| Conocer las páginas, las cuentas y los paneles | 4. Usar la aplicación web |
| Consultar rutas, parámetros, formatos de respuesta y códigos HTTP | 5. Referencia de la API del backend |
| Entender el módulo de clima | 6. Módulo Open-Meteo |
| Saber qué pantalla consume cada endpoint o agregar uno nuevo | 7. Consumo de la API desde el frontend |
| Ejecutar las pruebas y verificaciones | 8. Verificaciones y pruebas |
| Resolver un problema | 9. Solución de problemas |
| Conocer las limitaciones | 10. Limitaciones conocidas y desviaciones del plan |

## 8. Documentación relacionada

| Documento | Contenido |
|---|---|
| [Repositorio en GitHub](https://github.com/JuanMiranda-git/AgenciaViajes) | Código fuente, ramas por especificación y releases |
| `PROJECT_GUIDE.md` | Guía completa de instalación, ejecución y uso, referencia de la API y relación entre endpoints y pantallas |
| `FRONTEND/docs/design.md` | Sistema de diseño |
| `FRONTEND/docs/endpoint-coverage.md` | Las 191 operaciones con su wrapper y su pantalla |
| `FRONTEND/docs/api-contract-notes.md` | Hallazgos del contrato de la API |
| `FRONTEND/docs/qa-checklist.md` | Resultado de la verificación manual |
| `SRS/specs/NNN-*/plan.md`, `task.md` | Parte A — Backend y Parte B — Frontend de cada especificación |
| `SRS/open-meteo-v3.md` | Decisiones v3 del módulo de clima |
| `SRS/FRONTEND_IMPLEMENTATION_PLAN.md` | Especificación del frontend |

## 9. Atribución

Datos meteorológicos proporcionados por [Open-Meteo](https://open-meteo.com/),
bajo licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
