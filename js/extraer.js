// Saca del mensaje recibido los datos que rellenan huecos de las plantillas: día y actividad. Puro.
import { normalizar } from './texto.js';
import TEMAS from './data/temas.js';

const DIAS = [
  [/\bpasado manana\b/, 'pasado mañana'],
  [/\besta noche\b|\bhoy por la noche\b/, 'esta noche'],
  [/\bhoy\b|\besta tarde\b/, 'hoy'],
  [/\bmanana\b/, 'mañana'],
  [/\b(el )?(finde|fin de semana)\b/, 'el finde'],
  [/\b(este |el )?lunes\b/, 'el lunes'],
  [/\b(este |el )?martes\b/, 'el martes'],
  [/\b(este |el )?miercoles\b/, 'el miércoles'],
  [/\b(este |el )?jueves\b/, 'el jueves'],
  [/\b(este |el )?viernes\b/, 'el viernes'],
  [/\b(este |el )?sabado\b/, 'el sábado'],
  [/\b(este |el )?domingo\b/, 'el domingo'],
  [/\besta semana\b/, 'esta semana'],
];

// Frases que encajan tras «a» o «para»: «a cenar», «para un café».
const ACTIVIDADES = [
  [/\bdesayun/, 'desayunar'],
  [/\bcen(ar|amos|a)\b|\bcena\b/, 'cenar'],
  [/\bcomer\b|\bcomemos\b|\balmorzar\b|\bcomida\b/, 'comer'],
  [/\bcafe\b/, 'un café'],
  [/\bcanas\b|\bcerveza|\bbirra/, 'unas cañas'],
  [/\bcopa/, 'una copa'],
  [/\btomar algo\b|\btomamos algo\b/, 'tomar algo'],
  [/\bpeli\b|\bcine\b|\bpelicula\b/, 'una peli'],
  [/\bpasear\b|\bpaseo\b|\bandar\b/, 'dar un paseo'],
  [/\bplaya\b/, 'la playa'],
  [/\bhelado/, 'un helado'],
  [/\bbailar\b|\bdiscoteca\b|\bbaile\b/, 'bailar'],
  [/\bconcierto\b/, 'un concierto'],
  [/\bcorrer\b|\bgimnasio\b|\bgym\b/, 'hacer deporte'],
];

/** Devuelve { dia, actividad }, con `null` cuando no se detecta. */
export function extraer(texto) {
  const norm = normalizar(texto);
  const dia = DIAS.find(([re]) => re.test(norm))?.[1] ?? null;
  const actividad = ACTIVIDADES.find(([re]) => re.test(norm))?.[1] ?? null;
  return { dia, actividad };
}

// ---------- temas ----------
export const TEMA_POR_ID = Object.fromEntries(TEMAS.map((t) => [t.id, t]));
const MAX_TEMAS = 3;
const SIN_ELECCION = new Set(['si', 'no', 'asi', 'tambien', 'tampoco']);
const PREFIJOS = /^(?:que |tu |te gusta mas |te gusta |prefieres |prefiero |quieres |eliges |mejor |mas |vamos a |nos vamos de |un |una |el |la )+/;

/** Busca una palabra del tema entre las del mensaje (con su plural) y devuelve la forma singular original. */
function buscarPalabra(tema, tokens) {
  const conjunto = new Set(tema.palabras);
  for (const original of tokens) {
    const n = normalizar(original);
    if (conjunto.has(n)) return original.toLowerCase();
    if (n.endsWith('s') && conjunto.has(n.slice(0, -1))) return original.toLowerCase().slice(0, -1);
    if (n.endsWith('es') && conjunto.has(n.slice(0, -2))) return original.toLowerCase().slice(0, -2);
  }
  return null;
}

/** «¿Playa o montaña?»: devuelve { opcionA, opcionB } o `null`. Solo mira la última pregunta. */
export function extraerEleccion(texto) {
  const preguntas = String(texto ?? '').match(/[^?¿!.\n]+\?/gu) ?? [];
  const ultima = preguntas.at(-1);
  if (!ultima) return null;
  const m = ultima.match(/([\p{L}\p{N}]+(?:\s+[\p{L}\p{N}]+){0,2})\s+o\s+([\p{L}\p{N}]+(?:\s+[\p{L}\p{N}]+){0,2})\s*\?$/u);
  if (!m) return null;
  const limpiar = (s) => {
    let t = s.trim().toLowerCase();
    let sinPrefijo = normalizar(t).replace(PREFIJOS, '');
    if (sinPrefijo !== normalizar(t)) t = t.slice(t.length - sinPrefijo.length);
    return t.trim();
  };
  const a = limpiar(m[1]);
  const b = limpiar(m[2]);
  if (!a || !b || SIN_ELECCION.has(normalizar(a)) || SIN_ELECCION.has(normalizar(b)) || normalizar(a) === normalizar(b)) return null;
  return { opcionA: a, opcionB: b };
}

/** Temas detectados en el texto: [{ id, nombre, palabra, opcionA, opcionB }]. */
export function extraerTemas(texto) {
  const norm = normalizar(texto);
  const tokens = String(texto ?? '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const hallados = [];
  const eleccion = extraerEleccion(texto);
  if (eleccion) hallados.push({ id: 'eleccion', nombre: TEMA_POR_ID.eleccion.nombre, palabra: null, ...eleccion });
  for (const tema of TEMAS) {
    if (tema.id === 'eleccion') continue;
    const palabra = buscarPalabra(tema, tokens);
    if (palabra || tema.re?.test(norm)) hallados.push({ id: tema.id, nombre: tema.nombre, palabra, opcionA: null, opcionB: null });
  }
  return hallados.slice(0, MAX_TEMAS);
}
