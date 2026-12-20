// Utilidades de texto puras (sin DOM).

/** Minúsculas, sin acentos y con espacios colapsados: para comparar con expresiones regulares. */
export function normalizar(texto) {
  return String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const EMOJI = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

/** Quita los emojis y repara los espacios que dejan. */
export function quitarEmojis(texto) {
  // Un emoji entre dos frases hacía de punto: se sustituye por un punto para no pegar las frases.
  const sinPuntos = texto.replace(/([\p{L}\p{N}])[ \t]*(?:[\p{Extended_Pictographic}\uFE0F\u200D])+[ \t]*(?=[¿¡\p{Lu}])/gu, '$1. ');
  return sinPuntos
    .replace(EMOJI, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

/** Primera letra en mayúscula (para las muletillas colocadas al principio). */
export function capitalizar(texto) {
  return texto.charAt(0).toLocaleUpperCase('es') + texto.slice(1);
}

/** Generador pseudoaleatorio determinista (mulberry32), para las pruebas. */
export function crearRng(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
