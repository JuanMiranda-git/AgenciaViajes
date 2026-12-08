# Plan de implementación: eliminar construcción dinámica de UI en `bind.js`

> **Estado (2026-12-08): IMPLEMENTADO Y VERIFICADO.** Se aplicó el refactor en `FRONTEND/HTML/JavaScript_Fetch/core/bind.js` y se migraron las 15 pantallas de `Management_Dashboard/` citadas más las 10 pantallas de `Personal_Dashboard/`/`Worker_Dashboard/` que usan el mismo motor. Verificación: `grep` sin `createElement/insertRow/insertCell/innerHTML` en `core/bind.js` (y sin `innerHTML` en `JavaScript_Fetch`); 41/41 listas de Management y 19/19 de Worker/Personal con `template[data-role="fila"]` (1:1); sin theads vacíos en tablas reales; bloques `data-templates="detalle"` presentes donde hay detalle. Pendiente menor (fuera del defecto citado): 2 usos de `createElement('option')` en `pages/personal-reservar.page.js` y `pages/mgmt-api-console.page.js`.

## 1. Problema inicial (feedback del cliente / rúbrica)

**Criterio exigido por el cliente:**
> "Integración con la API vía fetch (sin componentes construidos dinámicamente por JS, sin datos mock, estados de carga/vacío/error)"

**Observación del cliente tras revisión:**
> "No hay innerHTML ni frameworks (0 resultados en grep), pero el motor genérico de tablas administrativas en `FRONTEND/HTML/JavaScript_Fetch/core/bind.js` (funciones `loadList`, `fillRow`, `listColumns`, `buildDl`, `buildTable`) construye dinámicamente filas, celdas y tablas/`<dl>` anidadas con `document.createElement`/`insertRow`/`insertCell`, en lugar de clonar una fila `<template>` ya maquetada. Afecta 15 pantallas de `Management_Dashboard/`. Esto es exactamente el patrón que la regla central de la rúbrica prohíbe y fuerza Insuficiente automático, sin importar la calidad del resto."

**Objetivo de la corrección:** cumplir la regla sin romper funcionalidad existente (fetch real, estados `idle/loading/empty/error/ready`, filtros, paginación, acciones por fila, detalle por ID, descarga PDF, dashboards de worker/personal).

---

## 2. Qué se analizó (evidencia)

### 2.1 Confirmación del defecto
- Búsqueda `createElement|insertRow|insertCell|innerHTML` en `FRONTEND/HTML/JavaScript_Fetch/**/*.js`:
  - **`core/bind.js`**: múltiples ocurrencias (único foco del defecto citado).
  - **`pages/personal-reservar.page.js`**: crea `<option>` (2 ocurrencias).
  - **`pages/mgmt-api-console.page.js`**: crea `<option>` (2 ocurrencias).
  - **No hay `innerHTML`**.
- Las páginas `mgmt-*.page.js` solo hacen `bindPage()` (lógica declarativa centralizada en `bind.js`).

### 2.2 Funciones de `core/bind.js` que incumplen

| Función | Líneas aprox. | Construcción dinámica | Uso |
|---|---:|---|---|
| `renderValue()` | 45-64 | `document.createElement('span')` para vacío/escalar | Detalles y celdas anidadas |
| `buildDl()` | 66-77 | `createElement('dl'/'dt'/'dd')` | Detalle de objeto (`Consultar por ID`) |
| `buildTable()` | 79-102 | `createElement('div'/'table'/'th')` + `insertRow()/insertCell()` | Arreglos/objetos anidados en detalle |
| `renderDetail()` | 104-117 | `createElement('p')` fallback | Todos los contenedores `[data-role="detalle"]` |
| `downloadBlob()` | 148-157 | `createElement('a')` temporal | Descarga de PDF (utilitario; no listado) |
| `listColumns()` | 182-207 | `createElement('th')` + reescribe thead | Rama auto-columnas cuando la respuesta no coincide con ths declarados / thead vacío |
| `fillRow()` | 219-238 | `tr.insertCell()` para datos y acciones | Cada fila de cada listado |
| `loadList()` | 291-292 | `tbody.insertRow()` por registro | Cada fila de cada listado |

**No incumplen (preservar tal cual):** `fillTemplate()`, `fillFields()`, `setFeedback()`, `readForm()`, `fillForm()`, `fillTargets()`, `bindActionForm()`, `bindPage()`, `bindList()`, `refreshList()`, validación de campos (atributos/texto), `inferFormat()`.

### 2.3 Alcance de pantallas afectadas

#### A. Las 15 pantallas de Management_Dashboard citadas (tienen `data-list`)
1. `FRONTEND/HTML/Management_Dashboard/auditoria.html` — 3 listas
2. `FRONTEND/HTML/Management_Dashboard/clientes.html` — 4 listas
3. `FRONTEND/HTML/Management_Dashboard/contratos.html` — 4 listas
4. `FRONTEND/HTML/Management_Dashboard/desempeno.html` — 3 listas
5. `FRONTEND/HTML/Management_Dashboard/index.html` — 4 listas
6. `FRONTEND/HTML/Management_Dashboard/itinerarios.html` — 1 lista
7. `FRONTEND/HTML/Management_Dashboard/notificaciones.html` — 5 listas
8. `FRONTEND/HTML/Management_Dashboard/paquetes.html` — 3 listas
9. `FRONTEND/HTML/Management_Dashboard/pqr.html` — 1 lista
10. `FRONTEND/HTML/Management_Dashboard/proveedores.html` — 2 listas
11. `FRONTEND/HTML/Management_Dashboard/reservas.html` — 2 listas
12. `FRONTEND/HTML/Management_Dashboard/roles-permisos.html` — 4 listas
13. `FRONTEND/HTML/Management_Dashboard/transporte.html` — 2 listas
14. `FRONTEND/HTML/Management_Dashboard/usuarios.html` — 1 lista
15. `FRONTEND/HTML/Management_Dashboard/ventas-pagos.html` — 2 listas

**Total: 41 instancias `[data-list]`.**

Contenedores de detalle `[data-role="detalle"]` en Management_Dashboard: 36 en 16 archivos (las 15 anteriores + `clima.html`). `perfil.html` también usa detalle; revisar si pasa por `renderDetail`.

#### B. Otras pantallas que usan el mismo motor (mismo patrón; se rompen si se cambia `bind.js` sin migrarlas)
- `FRONTEND/HTML/Personal_Dashboard/encuestas.html` (1 lista)
- `FRONTEND/HTML/Personal_Dashboard/pqr.html` (1 lista)
- `FRONTEND/HTML/Personal_Dashboard/reservas.html` (1 lista)
- `FRONTEND/HTML/Worker_Dashboard/agenda.html` (5 listas)
- `FRONTEND/HTML/Worker_Dashboard/clientes.html` (1 lista)
- `FRONTEND/HTML/Worker_Dashboard/desempeno.html` (2 listas)
- `FRONTEND/HTML/Worker_Dashboard/index.html` (4 listas)
- `FRONTEND/HTML/Worker_Dashboard/notificaciones.html` (2 listas)
- `FRONTEND/HTML/Worker_Dashboard/reservas.html` (1 lista)
- `FRONTEND/HTML/Worker_Dashboard/ventas.html` (1 lista)

**Total adicional: 10 páginas / 19 listas.** También tienen el mismo patrón y deben quedar consistentes con la rúbrica.

#### C. Usan `bind.js` sin listas dinámicas por este patrón
`pages/paquete-detalle.page.js`, `pages/personal-index.page.js`, `pages/personal-perfil.page.js`, `pages/personal-reservar.page.js`, `pages/mgmt-api-console.page.js` (usan `fillTemplate`/`fillFields`/`setFeedback`; no `loadList`).

### 2.4 Casos especiales detectados

1. **Listas con columnas declaradas + acciones** (mayoría): `<th data-field>` + `<template data-role="acciones">`.
2. **Listas con columnas declaradas sin acciones** (ej. resumen en `index.html`): no hay template de acciones.
3. **Listas con `<thead><tr></tr></thead>` vacío** (hoy dependen de auto-columnas dinámicas; **también incumplen** porque `listColumns()` crea `<th>`):
   - `FRONTEND/HTML/Management_Dashboard/index.html` — `#m-bitacora` (`bitacora.listar`).
   - `FRONTEND/HTML/Management_Dashboard/index.html` — `#m-por-vencer` (`contratos.porVencer`).
   - `FRONTEND/HTML/Management_Dashboard/clientes.html` — `#lista-clienteCategorias-listar` (`clienteCategorias.listar`).
   - `FRONTEND/HTML/Management_Dashboard/desempeno.html` — `#lista-desempeno-retroalimentacion` (`desempeno.retroalimentacion`).
   > **Acción:** definir columnas reales en HTML (thead + row template) confirmando la forma de respuesta real del endpoint/servicio antes de fijarlas.
4. **Detalles genéricos** (`buildDl/buildTable`) reciben objetos/arreglos con claves variables según endpoint. El cliente los nombró explícitamente ("tablas/`<dl>` anidadas"). Deben renderizarse clonando templates.
5. **`downloadBlob()`** crea un `<a>` temporal. No es componente de lista/tabla; se recomienda mantenerlo o reemplazarlo por un `<a data-role="descarga">` preexistente en el HTML si se busca cero `createElement` en `bind.js`.

---

## 3. Contrato de solución (regla a cumplir)

- La **estructura** (fila, celdas, dl, tabla anidada) vive en el **HTML** como `<template>`.
- JS **solo**: clona (`template.content.cloneNode(true)`), escribe texto (`textContent`), asigna atributos/datasets de estado (`data-state`, `data-estado`, `dataset.num`, `aria-busy`, disabled) y conecta listeners.
- **Prohibido** en el render de listas/detalles: `innerHTML`, `createElement`, `insertRow`, `insertCell`, construcción de nodos de UI por string.
- Mantener: fetch real, sin datos mock, estados loading/empty/error/ready visibles.

---

## 4. Diseño técnico propuesto

### 4.1 Listas: plantilla de fila (`template[data-role="fila"]`)

Agregar dentro de cada bloque de lista (junto a la tabla) un template de fila con la misma estructura de columnas que el thead.

**Ejemplo (lista con acciones, patrón `paquetes`):**
```html
<div class="m-tabla m-tabla--apilable">
  <table>
    <thead>
      <tr>
        <th scope="col" data-field="nombre">Paquete</th>
        <th scope="col" data-field="destino_principal">Destino</th>
        <th scope="col" data-field="fecha_inicio" data-format="date">Salida</th>
        <th scope="col" data-field="precio_base" data-format="currency">Precio</th>
        <th scope="col" data-field="capacidad_maxima" data-format="number">Cupo</th>
        <th scope="col" data-field="estado" data-format="estado">Estado</th>
        <th scope="col" data-role="col-acciones"><span class="a-visualmente-oculto">Acciones</span></th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>

  <!-- NUEVO: estructura de fila maquetada -->
  <template data-role="fila">
    <tr>
      <td data-field="nombre" data-label="Paquete"></td>
      <td data-field="destino_principal" data-label="Destino"></td>
      <td data-field="fecha_inicio" data-format="date" data-label="Salida"></td>
      <td data-field="precio_base" data-format="currency" data-label="Precio"></td>
      <td data-field="capacidad_maxima" data-format="number" data-label="Cupo"></td>
      <td data-field="estado" data-format="estado" data-label="Estado"></td>
      <td data-role="acciones" data-label="Acciones"></td>
    </tr>
  </template>

  <!-- EXISTENTE: se mantiene, se sigue clonando dentro del td de acciones -->
  <template data-role="acciones">
    <a class="a-btn a-btn--texto" href="#..." data-fill-target="..." data-submit="...">Ver</a>
    <a class="a-btn a-btn--texto" href="#..." data-fill-target="...">Seleccionar</a>
  </template>
</div>
```

**Reglas del contrato de fila:**
- Un `<td>` por cada `<th data-field>` del thead, mismo orden.
- `data-field` debe coincidir con la clave del dato.
- `data-format` opcional (si no está, JS usa `inferFormat(field, value)` como hoy).
- `data-label` recomendado para tablas apilables/mobile (hoy se asignaba por JS; moverlo al HTML).
- Si la lista tiene acciones: incluir `<td data-role="acciones" data-label="Acciones"></td>` y mantener el `<template data-role="acciones">` existente.
- Si la lista NO tiene acciones (resúmenes/index): no incluir celda/plantilla de acciones.

### 4.2 Listas: cambio en `bind.js`

**`loadList()` (reemplazar la construcción de filas):**
- Localizar `const tplFila = contenedor.querySelector('template[data-role="fila"]');`
- Si no existe: **no construir celdas**; registrar error claro (`console.error`) y dejar estado de error/empty según decisión (ver Fase 5). *No reintroducir fallback con createElement.*
- Por cada registro:
  - `const frag = tplFila.content.cloneNode(true);`
  - `const tr = frag.querySelector('tr');` (o usar el fragmento)
  - Para cada celda `[data-field]`: leer valor, calcular formato (`celda.dataset.format || inferFormat(...)`), asignar `textContent = formatBy(...)`, asignar `dataset.estado`/`dataset.num` igual que hoy.
  - Si hay `td[data-role="acciones"]` y `template[data-role="acciones"]`: clonar acciones dentro del td y conectar botones `[data-fill-target]` (misma lógica actual).
  - `tbody.append(frag);`

**`fillRow()`**: eliminar o convertir en helper puro que solo rellena una fila clonada (sin `insertCell`). Nombre sugerido: `fillRowClone(tr, fila, plantillaAcciones, idField)`.

**`listColumns()`**:
- Eliminar la rama que crea `<th>` y hace `fila.replaceChildren()/append(th)`.
- Conservar solo lectura declarativa: `thead th[data-field]`.
- Si no hay columnas declaradas, devolver `[]` y emitir `console.warn` con el id del contenedor (esto obliga a corregir el HTML; no debe ocurrir tras la Fase 1).

### 4.3 Detalle: plantillas para render genérico

Los detalles muestran objetos arbitrarios (`data-result` / `Consultar por ID`). Se deben clonar plantillas en vez de crear nodos.

**Bloque estándar a incluir en páginas que tengan `[data-role="detalle"]`** (una vez por página, por ejemplo al final de `main` o cerca del primer detalle; debe estar en el HTML):
```html
<div hidden aria-hidden="true" data-templates="detalle">
  <template data-role="tpl-detalle-mensaje"><p data-texto></p></template>
  <template data-role="tpl-detalle-vacio"><span data-texto></span></template>
  <template data-role="tpl-detalle-escalar"><span data-texto></span></template>
  <template data-role="tpl-detalle-dl"><dl></dl></template>
  <template data-role="tpl-detalle-campo">
    <dt data-campo-nombre></dt>
    <dd data-campo-valor></dd>
  </template>
  <template data-role="tpl-detalle-lista"><span data-texto></span></template>
  <template data-role="tpl-detalle-tabla-wrap">
    <div data-role="tabla-anidada"><table><thead><tr></tr></thead><tbody></tbody></table></div>
  </template>
  <template data-role="tpl-detalle-th"><th scope="col"></th></template>
  <template data-role="tpl-detalle-tr"><tr></tr></template>
  <template data-role="tpl-detalle-td"><td></td></template>
</div>
```

> **Nota de implementación:** el template `tpl-detalle-campo` contiene dos nodos (`dt` y `dd`) al mismo nivel; al clonarlo se obtienen ambos. `buildDl()` debe iterar campos, clonar este template por campo, rellenar dt/dd y anexar ambos al `<dl>` clonado desde `tpl-detalle-dl`. Esto evita `createElement`.

**Adaptación de funciones:**
- `renderValue(campo, valor, plantillas)`: en vez de crear spans, clonar `tpl-detalle-vacio`/`tpl-detalle-escalar`/`tpl-detalle-lista` y asignar `textContent`. Para estado (`inferFormat === 'estado'`), asignar `dataset.estado`.
- `buildDl(objeto, plantillas)`: clonar `tpl-detalle-dl`; por cada entrada clonar `tpl-detalle-campo`, setear dt/dd.
- `buildTable(filas, plantillas)`: clonar `tpl-detalle-tabla-wrap`; clonar `tpl-detalle-th` por columna; clonar `tpl-detalle-tr` por fila; clonar `tpl-detalle-td` por celda; rellenar con `renderValue`.
- `renderDetail(contenedor, datos)`: localizar plantillas (primero dentro del contenedor/página, ej. `document.querySelector('[data-templates="detalle"]')` o `contenedor.closest('main')/...`); limpiar destino con `replaceChildren()` (esto es válido, no crea nodos); montar nodos clonados.

**Importante:** no usar `innerHTML` para inyectar estas plantillas desde JS. Deben existir en el HTML.

### 4.4 `downloadBlob()`
- Opción A (mínimo cambio, bajo riesgo): dejarlo como está; no construye UI de tabla/lista. Documentar como excepción utilitaria.
- Opción B (cero `createElement`): agregar `<a data-role="descarga" hidden></a>` en el layout/página y reutilizarlo.

Recomendación: Opción A para este fix, salvo que el revisor exija cero absoluto.

---

## 5. Plan de ejecución paso a paso

### Fase 0 — Preparación
- [ ] Crear rama: `fix/bind-template-rows`.
- [ ] Confirmar baseline: `git status` limpio.
- [ ] Generar inventario automático de listas:
  - por archivo: cantidad de `data-list`, si tiene `template[data-role="fila"]` (hoy no), si tiene `template[data-role="acciones"]`, columnas `th[data-field]`, thead vacío.
- [ ] Confirmar respuesta real de las 4 listas con thead vacío (backend/servicio o endpoint local):
  - `bitacora.listar` (`#m-bitacora`, index).
  - `contratos.porVencer` (`#m-por-vencer`, index).
  - `clienteCategorias.listar` (`#lista-clienteCategorias-listar`, clientes).
  - `desempeno.retroalimentacion` (`#lista-desempeno-retroalimentacion`, desempeno).
- [ ] Smoke manual baseline (si el entorno corre): `paquetes.html`, `index.html`, una pantalla con detalle.

### Fase 1 — Corregir HTML de las 15 pantallas de Management_Dashboard
Para cada una de las 41 listas:
- [ ] Agregar `<template data-role="fila">` con `<td data-field>` alineado 1:1 a los `<th data-field>`.
- [ ] Incluir celda de acciones solo cuando ya exista `template[data-role="acciones"]`.
- [ ] Para las 4 listas con thead vacío: definir `<th data-field>` reales + row template.

Archivos:
- [ ] `FRONTEND/HTML/Management_Dashboard/auditoria.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/clientes.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/contratos.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/desempeno.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/index.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/itinerarios.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/notificaciones.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/paquetes.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/pqr.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/proveedores.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/reservas.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/roles-permisos.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/transporte.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/usuarios.html`
- [ ] `FRONTEND/HTML/Management_Dashboard/ventas-pagos.html`

### Fase 2 — Corregir HTML de pantallas Worker/Personal que usan el mismo motor
(Obligatorio para no romper y para no dejar la misma infracción en otras pantallas.)
- [ ] `FRONTEND/HTML/Personal_Dashboard/encuestas.html`
- [ ] `FRONTEND/HTML/Personal_Dashboard/pqr.html`
- [ ] `FRONTEND/HTML/Personal_Dashboard/reservas.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/agenda.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/clientes.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/desempeno.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/index.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/notificaciones.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/reservas.html`
- [ ] `FRONTEND/HTML/Worker_Dashboard/ventas.html`

### Fase 3 — Agregar plantillas de detalle en HTML
Agregar el bloque estándar `data-templates="detalle"` en páginas que renderizan detalle (`[data-role="detalle"]` / `data-result`).
- [ ] Management: las 15 citadas + `clima.html` + `perfil.html` (según corresponda).
- [ ] Worker: `desempeno.html`, `notificaciones.html`, `reservas.html`, `ventas.html` (y cualquier otra con detalle).
- [ ] Verificar que el bloque no afecte layout (`hidden aria-hidden="true"`).

### Fase 4 — Refactor de `core/bind.js`
- [ ] Reescribir `fillRow()`/`loadList()` para clonar `template[data-role="fila"]` y rellenar celdas existentes.
- [ ] Conservar conexión de acciones: clonar `template[data-role="acciones"]` dentro del `td[data-role="acciones"]` clonado y mantener `fillTargets`.
- [ ] Eliminar auto-construcción de thead en `listColumns()`; mantener lectura declarativa de ths.
- [ ] Reescribir `buildDl()`, `buildTable()`, `renderValue()`, `renderDetail()` para clonar templates de detalle.
- [ ] Mantener `replaceChildren()` para limpiar contenedores (no crea nodos).
- [ ] Mantener estados `aria-busy`/`data-state`/paginación/total/errores.
- [ ] No introducir `innerHTML`.
- [ ] Decidir sobre `downloadBlob()`: mantener (excepción utilitaria) o usar `<a>` preexistente.

### Fase 5 — Validación

#### Búsqueda estática (debe pasar)
```bash
grep -rn "innerHTML" FRONTEND/HTML/JavaScript_Fetch/ --include='*.js'
grep -rn "createElement\|insertRow\|insertCell" FRONTEND/HTML/JavaScript_Fetch/ --include='*.js'
```
Resultado esperado: **0 ocurrencias** en `core/bind.js` para el camino de listas/detalles. Si se deja `downloadBlob()` con `createElement('a')`, documentarlo explícitamente; idealmente 0 en todo `bind.js`.

#### Verificación funcional (manual, con backend/datos reales)
- [ ] **Lista con acciones + paginación + filtro** (`paquetes.html`): carga inicial, filtro, paginar, botón "Ver" rellena/consulta, "Seleccionar" rellena forms, estados loading/empty/error.
- [ ] **Lista sin acciones** (`index.html` reservas/PQR recientes).
- [ ] **Listas ex-thead-vacío** (`index.html` bitácora y contratos por vencer; `clientes.html` categorías por cliente; `desempeno.html` retroalimentación): renderiza columnas correctas y filas.
- [ ] **Detalle por ID** (`paquetes.html` consultar por ID): objeto simple y objeto con arreglo anidado (tabla anidada).
- [ ] **Descarga PDF** (contratos / informes donde aplique).
- [ ] **Worker/Personal**: una pantalla por dashboard (`Worker_Dashboard/reservas.html`, `Personal_Dashboard/reservas.html`).
- [ ] **Consola de estado** del navegador: sin errores JS.

#### No regresión
- [ ] `fillTemplate()` y `fillFields()` siguen funcionando (paquete-detalle, personal-index, perfil, reservar).
- [ ] No se modificaron `*.fetch.js`, `core/http.js`, `core/crud.js`, `core/registry.js`, `core/format.js`, CSS.
- [ ] Los formularios `data-action` (crear/actualizar/eliminar) siguen funcionando.

---

## 6. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Cambiar `bind.js` rompe todas las listas | Alto | Migrar HTML + JS de forma coordinada; probar por tipo de pantalla antes de dar por terminado. No dejar fallback con createElement. |
| Desalineación `th`/`td`/`data-field` | Alto | Generar row-template desde ths existentes (script) y revisar diff; mantener `data-field` como clave. |
| 4 listas con thead vacío reciben columnas mal elegidas | Medio | Confirmar payload real (backend/service/endpoint) antes de fijar columnas. |
| Detalle genérico (claves/anidación variable) rompe | Alto | Implementar templates de detalle con pruebas sobre respuestas reales (objeto con arreglo anidado). |
| Se corrigen solo las 15 de Management y quedan Worker/Personal rotas | Alto | Incluir las 10 pantallas Worker/Personal con `data-list` en la misma entrega. |
| Acciones por fila dejan de funcionar (`data-fill-target`/`data-submit`) | Medio | Mantener `template[data-role="acciones"]` existente y el mismo wiring de eventos; solo cambia que el td contenedor viene clonado. |
| CSS de tabla apilable depende de `data-label` | Bajo | Poner `data-label` en los `<td>` del row-template (antes se asignaba en JS). |
| `downloadBlob()` sigue usando `createElement` | Bajo (fuera del defecto citado) | Documentar o reemplazar por `<a>` preexistente. |

---

## 7. Archivos a tocar / no tocar

### Tocar
- `FRONTEND/HTML/JavaScript_Fetch/core/bind.js` (refactor de render).
- 15 HTML de `FRONTEND/HTML/Management_Dashboard/` con `data-list` (row templates + templates de detalle).
- 10 HTML de `FRONTEND/HTML/Personal_Dashboard/` y `FRONTEND/HTML/Worker_Dashboard/` con `data-list`.
- HTML con `[data-role="detalle"]` que necesiten el bloque de templates de detalle.

### No tocar (salvo evidencia de necesidad)
- `FRONTEND/HTML/JavaScript_Fetch/core/http.js`
- `FRONTEND/HTML/JavaScript_Fetch/core/crud.js`
- `FRONTEND/HTML/JavaScript_Fetch/core/registry.js`
- `FRONTEND/HTML/JavaScript_Fetch/core/format.js`
- `FRONTEND/HTML/JavaScript_Fetch/core/fields.js`
- `FRONTEND/HTML/JavaScript_Fetch/core/errors.js`
- `FRONTEND/HTML/JavaScript_Fetch/core/pagination.js`
- `FRONTEND/HTML/JavaScript_Fetch/*.fetch.js` (wrappers)
- `FRONTEND/HTML/JavaScript_Fetch/pages/*.page.js` (excepto si se decide corregir los `<option>` dinámicos; eso es separado)
- CSS / backend

### Fuera de alcance (registrar, no mezclar en este fix)
- `pages/personal-reservar.page.js` y `pages/mgmt-api-console.page.js`: creación dinámica de `<option>`. Mismo espíritu de rúbrica, pero distinto componente; tratar en cambio separado con plantilla de option.

---

## 8. Criterio de aceptación (definición de "listo")

1. El render de filas/celdas/detalles en `core/bind.js` no usa `createElement`, `insertRow`, `insertCell` ni `innerHTML`.
2. Cada lista (`data-list`) tiene `<template data-role="fila">` maquetado en HTML.
3. Las 15 pantallas de Management_Dashboard citadas funcionan con fetch real y muestran estados loading/empty/error.
4. Las pantallas Worker/Personal con el mismo motor no quedan rotas.
5. Las acciones por fila (Ver/Seleccionar), paginación, filtros y detalle por ID siguen operando.
6. No se introducen datos mock ni frameworks.
