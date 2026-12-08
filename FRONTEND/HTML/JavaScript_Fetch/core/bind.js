// ==========================================================
// core/bind.js
// Enlace de datos declarativo. Toda la estructura vive en el HTML
// como <template>: este modulo solo llama wrappers, clona plantillas
// (template.content.cloneNode), escribe texto con textContent y cambia
// atributos de estado (data-state, data-tipo, data-estado, aria-*).
// Nunca crea elementos con la API del DOM ni inyecta HTML como texto,
// y no aplica estilos.
//
// Listas    <div data-list="paquetes.listar" data-id-field="id_paquete">
//             <form data-filter>…</form>
//             <table><thead><tr><th data-field="nombre" data-format="estado">
//             <template data-role="fila"><tr><td data-field="nombre" data-label="Paquete">…
//                                         <td data-role="acciones" data-label="Acciones"></td></tr></template>
//             <template data-role="acciones">…</template>
//             <nav data-role="paginacion">…</nav>
//           </div>
// Acciones  <form data-action="paquetes.crear" data-params="id" data-refresh="lista-x">
// Detalle   <form data-action="paquetes.obtener" data-result="detalle-x">
//           <div id="detalle-x"><div data-role="detalle"></div></div>
//           <div hidden data-templates="detalle"><template data-role="tpl-detalle-…">…</div>
// Descarga  <a hidden data-role="descarga"></a>
// ==========================================================

import { resolve } from './registry.js';
import { coerce } from './fields.js';
import { messageFor, fieldErrors } from './errors.js';
import { pageInfo } from './pagination.js';
import { formatBy, humanize } from './format.js';

// ---- inferencia de formato por nombre de campo -------------------------

export function inferFormat(campo, valor) {
  const c = String(campo).toLowerCase();
  if (typeof valor === 'boolean') return 'bool';
  if (/^(puede_|es_|puede[A-Z]|es[A-Z])|acepta|activa|enviada|leida|usado|disponibilidad|documentacion_completa|anonima|notificaciones_?globales|reserva_activa|reembolso/i.test(campo)) return 'bool';
  if (c === 'estado' || c.endsWith('_estado') || c === 'resultado' || c === 'tipo_destino') return 'estado';
  if (/precio|valor|monto|total|saldo|tarifa|ventas_total/.test(c) && !/total_(reservas|usuarios)|^total$/.test(c)) return 'currency';
  if (/fecha_hora|_at$|createdat|updatedat|ultimo_acceso|expira|fecha_?generacion|fecha_?envio|fechahora/.test(c)) return 'datetime';
  if (/fecha|desde|hasta|periodo_?(inicio|fin)/.test(c)) return 'date';
  return 'text';
}

function esEscalar(v) {
  return v === null || ['string', 'number', 'boolean'].includes(typeof v);
}

// ---- detalle generico ---------------------------------------------------
// Las piezas del detalle (dl, dt/dd, tabla anidada, celdas, textos) son
// <template data-role="tpl-detalle-*"> dentro de [data-templates="detalle"].

function plantillaDetalle(rol) {
  const caja = document.querySelector('[data-templates="detalle"]');
  return caja ? caja.querySelector(`template[data-role="tpl-detalle-${rol}"]`) : null;
}

function clonar(rol) {
  const tpl = plantillaDetalle(rol);
  if (!tpl) throw new Error(`Falta la plantilla tpl-detalle-${rol} en la página.`);
  return tpl.content.cloneNode(true);
}

/** Clona una plantilla de texto y escribe el texto en su [data-texto]. */
function textoDesde(rol, texto) {
  const frag = clonar(rol);
  const nodo = frag.querySelector('[data-texto]');
  nodo.textContent = texto;
  return nodo;
}

function renderValue(campo, valor) {
  if (Array.isArray(valor)) {
    if (valor.length === 0) return textoDesde('vacio', 'Sin registros');
    if (valor.every(esEscalar)) return textoDesde('lista', valor.join(', '));
    return buildTable(valor);
  }
  if (valor && typeof valor === 'object') return buildDl(valor);
  const formato = inferFormat(campo, valor);
  const nodo = textoDesde('escalar', formatBy(formato, valor));
  if (formato === 'estado' && valor) nodo.dataset.estado = String(valor);
  return nodo;
}

export function buildDl(objeto) {
  const dl = clonar('dl').querySelector('dl');
  for (const [campo, valor] of Object.entries(objeto || {})) {
    if (/hash|contrasena/i.test(campo)) continue;
    const par = clonar('campo');
    par.querySelector('[data-campo-nombre]').textContent = humanize(campo);
    par.querySelector('[data-campo-valor]').append(renderValue(campo, valor));
    dl.append(par);
  }
  return dl;
}

export function buildTable(filas) {
  const envoltura = clonar('tabla-wrap').querySelector('[data-role="tabla-anidada"]');
  const columnas = Object.keys(filas[0] || {}).filter((k) => filas.some((f) => esEscalar(f[k])) && !/hash|contrasena/i.test(k));
  const cabecera = envoltura.querySelector('thead tr');
  for (const col of columnas) {
    const th = clonar('th').querySelector('th');
    th.textContent = humanize(col);
    cabecera.append(th);
  }
  const tbody = envoltura.querySelector('tbody');
  for (const fila of filas) {
    const tr = clonar('tr').querySelector('tr');
    for (const col of columnas) {
      const td = clonar('td').querySelector('td');
      td.dataset.label = humanize(col);
      td.append(renderValue(col, fila[col]));
      tr.append(td);
    }
    tbody.append(tr);
  }
  return envoltura;
}

export function renderDetail(contenedor, datos) {
  const destino = contenedor.querySelector('[data-role="detalle"]') || contenedor;
  destino.replaceChildren();
  try {
    if (Array.isArray(datos)) {
      destino.append(datos.length ? buildTable(datos) : renderValue('', []));
    } else if (datos && typeof datos === 'object') {
      destino.append(buildDl(datos));
    } else {
      destino.append(textoDesde('mensaje', datos === null || datos === undefined ? 'La operación no devolvió datos.' : String(datos)));
    }
  } catch (error) {
    // Sin plantillas en la pagina: se muestra el dato como texto plano.
    console.error(error);
    destino.replaceChildren();
    destino.textContent = typeof datos === 'object' ? JSON.stringify(datos, null, 2) : String(datos ?? '');
  }
  contenedor.dataset.state = 'ready';
}

// ---- retroalimentacion --------------------------------------------------

export function setFeedback(nodo, tipo, mensaje) {
  if (!nodo) return;
  nodo.dataset.tipo = tipo;
  nodo.textContent = mensaje;
}

function clearFieldErrors(form) {
  form.querySelectorAll('[aria-invalid="true"]').forEach((c) => c.removeAttribute('aria-invalid'));
  form.querySelectorAll('[data-error-for]').forEach((n) => { n.textContent = ''; });
}

function showFieldErrors(form, resultado) {
  let primero = null;
  for (const { campo, mensaje } of fieldErrors(resultado)) {
    const control = form.elements.namedItem(campo);
    const salida = form.querySelector(`[data-error-for="${CSS.escape(campo)}"]`);
    if (control && control.setAttribute) {
      control.setAttribute('aria-invalid', 'true');
      primero = primero || control;
    }
    if (salida) salida.textContent = mensaje;
  }
  if (primero) primero.focus();
}

// ---- descarga de archivos -----------------------------------------------

// Usa el enlace oculto <a data-role="descarga"> que ya esta en la pagina.
export function downloadBlob(resultado) {
  const url = URL.createObjectURL(resultado.blob);
  const enlace = document.querySelector('a[data-role="descarga"]');
  if (!enlace) {
    // Sin enlace en la pagina: el navegador abre el archivo en otra pestaña.
    window.open(url, '_blank', 'noopener');
    return;
  }
  enlace.href = url;
  enlace.download = resultado.filename || 'archivo.pdf';
  enlace.click();
  enlace.removeAttribute('href');
  enlace.removeAttribute('download');
  URL.revokeObjectURL(url);
}

// ---- lectura de formularios ---------------------------------------------

/** Devuelve { args, body } a partir de un formulario de accion. */
export function readForm(form) {
  const nombresParams = (form.dataset.params || '').split(',').map((s) => s.trim()).filter(Boolean);
  const params = nombresParams.map((n) => {
    const control = form.elements.namedItem(n);
    return control ? control.value.trim() : '';
  });
  const body = {};
  for (const control of form.elements) {
    if (!control.name || control.name.startsWith('_') || nombresParams.includes(control.name)) continue;
    if (control.type === 'submit' || control.type === 'button') continue;
    const tipo = control.dataset.type || (control.type === 'checkbox' ? 'bool' : 'text');
    const valor = coerce(tipo, control.value, control.checked);
    if (valor !== undefined) body[control.name] = valor;
  }
  return { params, body };
}

// ---- listas -------------------------------------------------------------

const listas = new Map();

// Columnas declaradas en el HTML (solo lectura; nunca se construyen).
function listColumns(tabla, contenedor) {
  const ths = [...tabla.querySelectorAll('thead th[data-field]')];
  if (!ths.length) console.warn(`La lista ${contenedor.id || contenedor.dataset.list} no declara columnas <th data-field>.`);
  return ths.map((th) => ({ field: th.dataset.field, format: th.dataset.format, label: th.textContent.trim() }));
}

function rowsFrom(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    for (const clave of ['filas', 'items', 'registros', 'resultados', 'reservas', 'data']) {
      if (Array.isArray(data[clave])) return data[clave];
    }
  }
  return null;
}

/**
 * Clona la fila maquetada <template data-role="fila"> y escribe cada
 * <td data-field> con textContent. Las acciones se clonan de
 * <template data-role="acciones"> dentro de <td data-role="acciones">.
 */
function fillRowClone(plantillaFila, fila, plantillaAcciones, idField) {
  const fragmento = plantillaFila.content.cloneNode(true);
  fragmento.querySelectorAll('td[data-field]').forEach((td) => {
    const campo = td.dataset.field;
    const valor = fila[campo];
    const formato = td.dataset.format || inferFormat(campo, valor);
    td.textContent = formatBy(formato, valor);
    if (formato === 'estado' && valor) td.dataset.estado = String(valor);
    if (formato === 'currency' || formato === 'number') td.dataset.num = '';
  });
  const celdaAcciones = fragmento.querySelector('td[data-role="acciones"]');
  if (celdaAcciones && plantillaAcciones) {
    celdaAcciones.append(plantillaAcciones.content.cloneNode(true));
    celdaAcciones.querySelectorAll('[data-fill-target]').forEach((boton) => {
      boton.addEventListener('click', () => fillTargets(boton, fila, idField));
    });
  }
  return fragmento;
}

export async function loadList(contenedor, extra = {}) {
  const fn = resolve(contenedor.dataset.list);
  if (!fn) return;
  const tabla = contenedor.querySelector('table');
  const tbody = tabla.querySelector('tbody');
  const plantillaFila = contenedor.querySelector('template[data-role="fila"]');
  const filtro = contenedor.querySelector('form[data-filter]');
  const estadoTexto = contenedor.querySelector('[data-role="estado-texto"]');
  const estado = listas.get(contenedor) || { page: 1 };
  Object.assign(estado, extra);
  listas.set(contenedor, estado);

  const query = {};
  const nombresParams = (contenedor.dataset.listParams || '').split(',').filter(Boolean);
  const args = [];
  if (filtro) {
    for (const control of filtro.elements) {
      if (!control.name || control.value === '') continue;
      if (nombresParams.includes(control.name)) continue;
      query[control.name] = control.value;
    }
    for (const n of nombresParams) {
      const control = filtro.elements.namedItem(n);
      args.push(control ? control.value.trim() : '');
    }
  }
  if (nombresParams.length && args.some((a) => a === '')) {
    contenedor.dataset.state = 'idle';
    if (tbody) tbody.replaceChildren();
    return;
  }
  if (contenedor.dataset.paginated !== undefined) {
    query.page = estado.page;
    query.limit = Number(contenedor.dataset.limit) || 20;
  }

  if (!tbody || !plantillaFila) {
    console.error(`La lista ${contenedor.id || contenedor.dataset.list} necesita <tbody> y <template data-role="fila">.`);
    contenedor.dataset.state = 'error';
    if (estadoTexto) estadoTexto.textContent = 'Esta lista no se puede mostrar.';
    return;
  }

  contenedor.dataset.state = 'loading';
  contenedor.setAttribute('aria-busy', 'true');
  const res = await fn(...args, query);
  contenedor.removeAttribute('aria-busy');

  if (!res.ok) {
    contenedor.dataset.state = 'error';
    if (estadoTexto) estadoTexto.textContent = messageFor(res);
    return;
  }

  let filas = rowsFrom(res.data);
  if (!filas && res.data && typeof res.data === 'object') filas = [res.data];
  filas = filas || [];
  listColumns(tabla, contenedor);
  const plantillaAcciones = contenedor.querySelector('template[data-role="acciones"]');
  tbody.replaceChildren(...filas.map((fila) => fillRowClone(plantillaFila, fila, plantillaAcciones, contenedor.dataset.idField)));

  const info = pageInfo(res.meta, filas.length);
  const pag = contenedor.querySelector('[data-role="paginacion"]');
  if (pag) {
    const texto = pag.querySelector('[data-role="pagina-actual"]');
    if (texto) texto.textContent = `Página ${info.pagina} de ${info.totalPaginas} (${info.total} registros)`;
    const prev = pag.querySelector('[data-page="prev"]');
    const next = pag.querySelector('[data-page="next"]');
    if (prev) prev.disabled = !info.anterior;
    if (next) next.disabled = !info.siguiente;
  }
  const total = contenedor.querySelector('[data-role="total"]');
  if (total) total.textContent = String(info.total);
  contenedor.dataset.state = filas.length ? 'ready' : 'empty';
}

function bindList(contenedor) {
  const filtro = contenedor.querySelector('form[data-filter]');
  if (filtro) {
    filtro.addEventListener('submit', (ev) => {
      ev.preventDefault();
      loadList(contenedor, { page: 1 });
    });
  }
  contenedor.querySelectorAll('[data-page]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const estado = listas.get(contenedor) || { page: 1 };
      const page = boton.dataset.page === 'next' ? estado.page + 1 : Math.max(1, estado.page - 1);
      loadList(contenedor, { page });
    });
  });
  contenedor.querySelectorAll('[data-action="reintentar"]').forEach((boton) => {
    boton.addEventListener('click', () => loadList(contenedor));
  });
  if (contenedor.dataset.autoload !== undefined) loadList(contenedor);
}

export function refreshList(id) {
  const contenedor = document.getElementById(id);
  if (contenedor && contenedor.dataset.list) loadList(contenedor);
}

// ---- relleno desde una fila ----------------------------------------------

function valorParaControl(control, valor) {
  if (valor === null || valor === undefined) return '';
  if (control.type === 'date') return String(valor).slice(0, 10);
  if (control.type === 'datetime-local') return String(valor).replace(' ', 'T').slice(0, 16);
  if (control.type === 'time') return String(valor).slice(0, 5);
  if (control.dataset.type === 'json') return JSON.stringify(valor, null, 2);
  if (typeof valor === 'object') return '';
  return String(valor);
}

/** Escribe en los controles de un formulario los valores de un objeto. */
export function fillForm(form, datos) {
  for (const control of form.elements) {
    if (!control.name || !(control.name in (datos || {}))) continue;
    const valor = datos[control.name];
    if (control.type === 'checkbox') control.checked = valor === true || valor === 1 || valor === '1';
    else control.value = valorParaControl(control, valor);
  }
}

function fillTargets(boton, fila, idField) {
  const destinos = boton.dataset.fillTarget.split(',').map((s) => s.trim());
  for (const id of destinos) {
    const form = document.getElementById(id);
    if (!form) continue;
    for (const control of form.elements) {
      if (!control.name) continue;
      const origen = control.dataset.from || control.name;
      const valor = origen === '@id' ? fila[idField] : fila[origen];
      if (valor === undefined) continue;
      if (control.type === 'checkbox') control.checked = valor === true || valor === 1 || valor === '1';
      else control.value = valorParaControl(control, valor);
    }
    const nombre = form.querySelector('[data-role="registro"]');
    if (nombre) nombre.textContent = String(fila.nombre || fila.nombre_completo || fila.codigo || fila.radicado || fila[idField] || '');
  }
  if (boton.dataset.submit) {
    const form = document.getElementById(boton.dataset.submit);
    if (form) form.requestSubmit();
  }
}

// ---- formularios de accion -----------------------------------------------

async function submitAction(form) {
  const fn = resolve(form.dataset.action);
  const feedback = form.querySelector('[data-role="feedback"]');
  const boton = form.querySelector('[type="submit"]');
  if (!fn) {
    setFeedback(feedback, 'error', 'Esta acción no está disponible.');
    return;
  }
  clearFieldErrors(form);
  const invalidos = [...form.elements].filter((c) => c.willValidate && !c.checkValidity());
  if (invalidos.length) {
    for (const control of invalidos) {
      control.setAttribute('aria-invalid', 'true');
      const salida = form.querySelector(`[data-error-for="${CSS.escape(control.name)}"]`);
      if (salida) salida.textContent = control.validationMessage;
    }
    setFeedback(feedback, 'error', invalidos.some((c) => c.name === '_confirmar')
      ? 'Marca la casilla de confirmación para continuar.'
      : 'Revisa los campos marcados.');
    invalidos[0].focus();
    return;
  }
  let leido;
  try {
    leido = readForm(form);
  } catch {
    setFeedback(feedback, 'error', 'El campo JSON no tiene un formato válido.');
    return;
  }
  if (leido.params.some((p) => p === '')) {
    setFeedback(feedback, 'error', 'Indica el identificador del registro.');
    return;
  }

  form.dataset.state = 'loading';
  form.setAttribute('aria-busy', 'true');
  if (boton) boton.disabled = true;
  setFeedback(feedback, 'info', 'Enviando…');
  const res = await fn(...leido.params, leido.body);
  form.removeAttribute('aria-busy');
  if (boton) boton.disabled = false;

  if (!res.ok) {
    form.dataset.state = 'error';
    setFeedback(feedback, 'error', messageFor(res));
    showFieldErrors(form, res);
    return res;
  }

  form.dataset.state = 'success';
  if (res.blob) {
    downloadBlob(res);
    setFeedback(feedback, 'exito', `Descargado: ${res.filename}`);
    return res;
  }
  setFeedback(feedback, 'exito', res.mensaje || 'Operación completada.');
  if (form.dataset.result) {
    const destino = document.getElementById(form.dataset.result);
    if (destino) renderDetail(destino, res.data);
  }
  if (form.dataset.refresh) form.dataset.refresh.split(',').forEach((id) => refreshList(id.trim()));
  if (form.dataset.resetOnSuccess !== undefined) form.reset();
  return res;
}

export function bindActionForm(form, onDone) {
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const res = await submitAction(form);
    if (onDone && res) onDone(res, form);
  });
}

// ---- punto de entrada ----------------------------------------------------

export function bindPage(raiz = document) {
  raiz.querySelectorAll('[data-list]').forEach(bindList);
  raiz.querySelectorAll('form[data-action]').forEach((form) => {
    bindActionForm(form);
    if (form.dataset.autorun !== undefined) form.requestSubmit();
  });
}

// ---- plantillas con campos ------------------------------------------------

/**
 * Clona un <template> y escribe cada [data-campo] con textContent,
 * usando data-formato (currency, date, estado, truncate…). Los
 * [data-enlace] reciben el href indicado. Devuelve el fragmento.
 */
export function fillTemplate(tpl, datos, { enlace } = {}) {
  const fragmento = tpl.content.cloneNode(true);
  fragmento.querySelectorAll('[data-campo]').forEach((nodo) => {
    const valor = datos ? datos[nodo.dataset.campo] : undefined;
    const formato = nodo.dataset.formato || 'text';
    nodo.textContent = formatBy(formato, valor);
    if (formato === 'estado' && valor) nodo.dataset.estado = String(valor);
  });
  if (enlace) fragmento.querySelectorAll('[data-enlace]').forEach((a) => { a.href = enlace; });
  return fragmento;
}

/** Escribe el texto de [data-campo] dentro de una raiz ya presente. */
export function fillFields(raiz, datos) {
  raiz.querySelectorAll('[data-campo]').forEach((nodo) => {
    const valor = datos ? datos[nodo.dataset.campo] : undefined;
    const formato = nodo.dataset.formato || 'text';
    nodo.textContent = formatBy(formato, valor);
    if (formato === 'estado' && valor) nodo.dataset.estado = String(valor);
  });
}
