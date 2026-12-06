// Consola de API: arma un formulario desde endpoint-manifest.js y
// llama al wrapper real (registry.js). Muestra la respuesta
// normalizada por core/http.js.
import { sesion } from './guard-management.page.js';
import { ENDPOINTS, TOTAL_ESPERADO } from '../endpoint-manifest.js';
import { resolve } from '../core/registry.js';
import { parseField, pathParams, sampleBody } from '../core/fields.js';
import { setFeedback, downloadBlob, fillTemplate } from '../core/bind.js';
import { messageFor } from '../core/errors.js';

if (sesion) {
  const form = document.getElementById('form-consola');
  const grupo = form.elements.namedItem('grupo');
  const operacion = form.elements.namedItem('operacion');
  const paramsBox = form.querySelector('[data-role="params"]');
  const tplParam = document.getElementById('tpl-param');
  const salida = document.getElementById('consola-respuesta');
  const feedback = form.querySelector('[data-role="feedback"]');
  const q = (r, raiz = form) => raiz.querySelector(`[data-role="${r}"]`);

  const grupos = [...new Set(ENDPOINTS.map((e) => e.group))];
  for (const g of grupos) {
    const o = document.createElement('option');
    o.value = g;
    o.textContent = `${g} (${ENDPOINTS.filter((e) => e.group === g).length})`;
    grupo.append(o);
  }

  function opcionesOperacion() {
    operacion.replaceChildren();
    for (const e of ENDPOINTS.filter((x) => x.group === grupo.value)) {
      const o = document.createElement('option');
      o.value = e.id;
      o.textContent = `${e.method} ${e.path || '/api/weather'}, ${e.id}`;
      operacion.append(o);
    }
    pintarOperacion();
  }

  const actual = () => ENDPOINTS.find((e) => e.id === operacion.value);

  function pintarOperacion() {
    const e = actual();
    if (!e) return;
    q('metodo').textContent = e.method;
    q('ruta').textContent = e.envelope === 'weather' ? '/api/weather' : `/api/v1${e.path}`;
    q('acceso').textContent = e.access === 'PUBLIC' ? 'Pública' : e.access === 'AUTH' ? 'Requiere sesión' : `Permiso ${e.access}`;
    q('wrapper').textContent = e.wrapper;
    q('ui').textContent = e.ui;
    paramsBox.replaceChildren();
    for (const p of pathParams(e.path)) {
      const campo = tplParam.content.cloneNode(true);
      const label = campo.querySelector('label');
      const input = campo.querySelector('input');
      label.htmlFor = `consola-param-${p}`;
      label.textContent = `Parámetro :${p}`;
      input.id = `consola-param-${p}`;
      input.name = `param_${p}`;
      paramsBox.append(campo);
    }
    const conQuery = e.query.length > 0;
    q('campo-query').hidden = !conQuery;
    form.elements.namedItem('query').value = conQuery ? '{}' : '';
    q('ayuda-query').textContent = conQuery ? `Admite: ${e.query.map((s) => parseField(s).name).join(', ')}.` : '';
    const conBody = e.body.length > 0;
    q('campo-body').hidden = !conBody;
    form.elements.namedItem('body').value = conBody ? JSON.stringify(sampleBody(e.body), null, 2) : '';
    q('ayuda-body').textContent = conBody ? `Obligatorios: ${e.body.map(parseField).filter((f) => f.required).map((f) => f.name).join(', ') || 'ninguno'}.` : '';
    const escribe = e.method !== 'GET';
    q('campo-confirmar').hidden = !escribe;
    form.elements.namedItem('_confirmar').checked = false;
    setFeedback(feedback, 'info', '');
  }

  grupo.addEventListener('change', opcionesOperacion);
  operacion.addEventListener('change', pintarOperacion);

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const e = actual();
    const fn = e && resolve(e.wrapper.replace('.fetch.js#', '.'));
    if (!fn) { setFeedback(feedback, 'error', 'El wrapper de esta operación no está registrado.'); return; }
    if (e.method !== 'GET' && !form.elements.namedItem('_confirmar').checked) {
      setFeedback(feedback, 'error', 'Marca la casilla de confirmación para enviar una operación que modifica datos.');
      return;
    }
    const args = [];
    for (const p of pathParams(e.path)) {
      const v = form.elements.namedItem(`param_${p}`).value.trim();
      if (!v) { setFeedback(feedback, 'error', `Indica el parámetro :${p}.`); return; }
      args.push(v);
    }
    let extra;
    try {
      if (e.body.length) extra = JSON.parse(form.elements.namedItem('body').value || '{}');
      else if (e.query.length) extra = JSON.parse(form.elements.namedItem('query').value || '{}');
    } catch {
      setFeedback(feedback, 'error', 'El JSON no tiene un formato válido.');
      return;
    }
    if (extra !== undefined) args.push(extra);
    salida.dataset.state = 'loading';
    setFeedback(feedback, 'info', 'Enviando…');
    const res = await fn(...args);
    salida.dataset.state = 'ready';
    q('status', salida).textContent = String(res.status ?? 'sin respuesta');
    q('ok', salida).textContent = res.ok ? 'Correcto' : 'Error';
    q('ms', salida).textContent = res.ms !== undefined ? `${res.ms} ms` : 'Sin dato';
    q('mensaje', salida).textContent = res.ok ? (res.mensaje || '') : messageFor(res);
    if (res.blob) {
      downloadBlob(res);
      q('json', salida).textContent = JSON.stringify({ ok: res.ok, archivo: res.filename, tipo: res.contentType, bytes: res.blob.size }, null, 2);
    } else {
      q('json', salida).textContent = JSON.stringify({ ok: res.ok, status: res.status, mensaje: res.mensaje, data: res.data, meta: res.meta, error: res.error }, null, 2);
    }
    setFeedback(feedback, res.ok ? 'exito' : 'error', res.ok ? 'Operación completada.' : 'La operación devolvió un error.');
  });

  // Cobertura por grupo
  q('total-ops', document).textContent = String(ENDPOINTS.length);
  q('esperadas', document).textContent = String(TOTAL_ESPERADO);
  const lista = q('cobertura', document);
  const tpl = document.getElementById('tpl-cobertura');
  for (const g of grupos) lista.append(fillTemplate(tpl, { grupo: g, total: String(ENDPOINTS.filter((e) => e.group === g).length) }));

  opcionesOperacion();
}
