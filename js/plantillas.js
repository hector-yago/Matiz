// Rellena huecos y variantes de género de una plantilla. Puro.
//   {nombre} {dia} {actividad}   datos de la conversación
//   [masculino|femenino]         género de la otra persona (se descarta si es «neutro»)
//   <masculino|femenino>         género de quien escribe (ajuste «Yo»)
import { capitalizar, quitarEmojis } from './texto.js';

const HUECO = /\{(nombre|dia|actividad|palabra|opcionA|opcionB)\}/g;
const OTRA = /\[([^[\]|]+)\|([^[\]|]+)\]/g;
const YO = /<([^<>|]+)\|([^<>|]+)>/g;

/** Qué necesita una plantilla para poder usarse. */
export function requisitos(texto) {
  const pide = new Set();
  for (const m of texto.matchAll(HUECO)) pide.add(m[1]);
  if (new RegExp(OTRA.source).test(texto)) pide.add('genero');
  return pide;
}

/** Devuelve el texto final o `null` si falta algún dato. */
export function rellenar(texto, ctx = {}) {
  const otro = ctx.otro ?? 'n';
  const yo = ctx.yo ?? 'm';
  const nombre = (ctx.nombre ?? '').trim();
  const datos = {
    nombre: nombre ? capitalizar(nombre) : null,
    dia: ctx.dia ?? null,
    actividad: ctx.actividad ?? null,
    palabra: ctx.palabra ?? null,
    opcionA: ctx.opcionA ?? null,
    opcionB: ctx.opcionB ?? null,
  };
  let falta = false;
  let salida = texto.replace(HUECO, (_, k) => {
    if (!datos[k]) falta = true;
    return datos[k] ?? '';
  });
  salida = salida.replace(OTRA, (_, m, f) => {
    if (otro === 'n') {
      falta = true;
      return '';
    }
    return otro === 'f' ? f : m;
  });
  salida = salida.replace(YO, (_, m, f) => (yo === 'f' ? f : m));
  if (falta) return null;
  const limpio = salida.replace(/\s{2,}/g, ' ').trim();
  // Un dato que cae al principio de una frase (tras un punto) también empieza en mayúscula.
  return capitalizar(limpio.replace(/([.!?]\s+)(\p{Ll})/gu, (_, p, l) => p + l.toLocaleUpperCase('es')));
}

const FRECUENCIA = { nunca: 0, aveces: 0.35, siempre: 1 };

function minuscula(texto) {
  return /^\p{Lu}\p{Ll}/u.test(texto) ? texto.charAt(0).toLocaleLowerCase('es') + texto.slice(1) : texto;
}

/** Añade las expresiones propias del usuario al principio y/o al final, según la frecuencia elegida. */
export function aplicarJerga(texto, jerga, rng) {
  const prob = FRECUENCIA[jerga?.frecuencia] ?? 0;
  if (!prob) return texto;
  const inicio = (jerga.inicio ?? []).filter(Boolean);
  const fin = (jerga.fin ?? []).filter(Boolean);
  let salida = texto;
  if (inicio.length && rng() < prob) {
    const e = inicio[Math.floor(rng() * inicio.length)].trim();
    salida = `${/[,;:.!?…]$/.test(e) ? e : `${e},`} ${minuscula(salida)}`;
    salida = capitalizar(salida);
  }
  if (fin.length && rng() < prob) {
    const e = fin[Math.floor(rng() * fin.length)].trim();
    salida = `${salida} ${e}`;
  }
  return salida;
}

/** Aplica los ajustes de forma: emojis sí/no. */
export function darFormato(texto, ajustes) {
  return ajustes?.emojis === false ? quitarEmojis(texto) : texto;
}
