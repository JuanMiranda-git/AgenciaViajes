// ==========================================================
// core/fields.js
// Interpreta la mini-sintaxis de campos del manifiesto
// ("nombre*:tipo") y prepara valores de ejemplo para la consola.
// Funciones puras, sin DOM.
// ==========================================================

export function parseField(spec) {
  const [cabeza, tipoCrudo = 'text'] = spec.split(':');
  const required = cabeza.endsWith('*');
  const name = required ? cabeza.slice(0, -1) : cabeza;
  const options = tipoCrudo.includes('|') ? tipoCrudo.split('|') : null;
  return { name, required, type: options ? 'enum' : tipoCrudo, options };
}

export function pathParams(path) {
  return [...String(path).matchAll(/:([A-Za-z]+)/g)].map((m) => m[1]);
}

function sample(campo) {
  switch (campo.type) {
    case 'enum': return campo.options[0];
    case 'int': return 1;
    case 'number': return 0;
    case 'bool': return true;
    case 'date': return '2027-01-10';
    case 'datetime': return '2027-01-10T08:00:00';
    case 'time': return '08:00';
    case 'email': return 'correo@example.com';
    case 'tel': return '3000000000';
    case 'ids': return [1];
    case 'json': return campo.name === 'pasajeros'
      ? [{ nombre_completo: 'Nombre de ejemplo', tipo_documento: 'CC', numero_documento: '1000000000', es_principal: true }]
      : {};
    default: return '';
  }
}

/** Cuerpo de ejemplo con los campos obligatorios primero. */
export function sampleBody(specs = []) {
  const cuerpo = {};
  for (const campo of specs.map(parseField)) cuerpo[campo.name] = sample(campo);
  return cuerpo;
}

/** Convierte el valor de un control segun su tipo declarado. */
export function coerce(tipo, valor, marcado) {
  switch (tipo) {
    case 'bool': return Boolean(marcado);
    case 'int': return valor === '' ? undefined : parseInt(valor, 10);
    case 'number': return valor === '' ? undefined : Number(valor);
    case 'ids': return valor === '' ? [] : valor.split(',').map((v) => parseInt(v.trim(), 10)).filter(Number.isInteger);
    case 'json':
      if (valor.trim() === '') return undefined;
      return JSON.parse(valor);
    case 'datetime': return valor === '' ? undefined : valor.replace('T', ' ').length === 16 ? `${valor.replace('T', ' ')}:00` : valor.replace('T', ' ');
    default: return valor === '' ? undefined : valor;
  }
}
