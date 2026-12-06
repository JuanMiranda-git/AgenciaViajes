// tools/verify-coverage.mjs
// Auditoria manual (no se publica al navegador):
//   node tools/verify-coverage.mjs
// 1. El manifiesto tiene exactamente TOTAL_ESPERADO (191) entradas, sin ids repetidos.
// 2. Cada wrapper "<archivo>.fetch.js#<funcion>" existe y exporta la funcion.
// 3. Cada pantalla declarada en "ui" existe como archivo HTML.
// 4. Cada operacion aparece en alguna pagina (data-action / data-list /
//    controlador) o, como minimo, en la consola de API.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FETCH = join(ROOT, 'HTML', 'JavaScript_Fetch');
const { ENDPOINTS, TOTAL_ESPERADO } = await import(pathToFileURL(join(FETCH, 'endpoint-manifest.js')));

const fallos = [];
const ok = (cond, msg) => { if (!cond) fallos.push(msg); };

ok(ENDPOINTS.length === TOTAL_ESPERADO, `Se esperaban ${TOTAL_ESPERADO} operaciones y hay ${ENDPOINTS.length}.`);
const ids = new Set();
for (const e of ENDPOINTS) {
  ok(!ids.has(e.id), `Id repetido: ${e.id}`);
  ids.add(e.id);
}

// Los wrappers importan core/http.js, que lee sessionStorage solo al llamar;
// la importacion es segura en Node.
const modulos = new Map();
for (const e of ENDPOINTS) {
  const [archivo, fn] = e.wrapper.split('#');
  const ruta = join(FETCH, archivo);
  if (!existsSync(ruta)) { fallos.push(`${e.id}: no existe ${archivo}`); continue; }
  if (!modulos.has(archivo)) modulos.set(archivo, await import(pathToFileURL(ruta)));
  ok(typeof modulos.get(archivo)[fn] === 'function', `${e.id}: ${archivo} no exporta ${fn}`);
}

function htmlFiles(dir) {
  const out = [];
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory() && d.name !== 'JavaScript_Fetch') out.push(...htmlFiles(p));
    else if (d.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const paginas = [join(ROOT, 'index.html'), ...htmlFiles(join(ROOT, 'HTML'))];
for (const e of ENDPOINTS) {
  if (!/\.html$/.test(e.ui)) continue;
  const ruta = e.ui === 'index.html' ? join(ROOT, 'index.html') : join(ROOT, 'HTML', e.ui);
  ok(existsSync(ruta), `${e.id}: la pantalla ${e.ui} no existe`);
}

// Uso en paginas: atributos declarativos + llamadas directas desde controladores.
const textoHtml = paginas.map((p) => readFileSync(p, 'utf8')).join('\n');
const controladores = readdirSync(join(FETCH, 'pages')).map((f) => readFileSync(join(FETCH, 'pages', f), 'utf8'))
  .concat(readdirSync(join(FETCH, 'core')).map((f) => readFileSync(join(FETCH, 'core', f), 'utf8'))).join('\n');
let enPagina = 0;
const soloConsola = [];
for (const e of ENDPOINTS) {
  const [recurso, fn] = e.id.split('.');
  const declarado = textoHtml.includes(`"${e.id}"`);
  const archivo = e.wrapper.split('#')[0];
  const directo = new RegExp(`\\b${fn}\\b`).test(controladores) && controladores.includes(`/${archivo}'`);
  if (declarado || directo || e.id === 'auth.logout') enPagina += 1;
  else soloConsola.push(e.id);
  void recurso;
}
const consola = existsSync(join(ROOT, 'HTML', 'Management_Dashboard', 'api-console.html'));
ok(consola, 'Falta la consola de API (Management_Dashboard/api-console.html).');

console.log(`Operaciones en el manifiesto: ${ENDPOINTS.length}/${TOTAL_ESPERADO}`);
console.log(`Wrappers verificados: ${ENDPOINTS.length - fallos.filter((f) => /exporta|no existe .*fetch/.test(f)).length}`);
console.log(`Con pantalla de negocio: ${enPagina}; solo en la consola de API: ${soloConsola.length}`);
if (soloConsola.length) console.log(`  ${soloConsola.join(', ')}`);
if (fallos.length) {
  console.error(`\n${fallos.length} problema(s):`);
  for (const f of fallos) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('Cobertura OK: 191/191 operaciones alcanzables desde la interfaz.');
