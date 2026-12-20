// Motor de respuestas: elige y rellena plantillas por tono. Puro: el azar y el historial llegan por parámetro.
import { TONOS } from './data/tonos.js';
import TEMAS from './data/temas.js';
import { aplicarJerga, darFormato, rellenar } from './plantillas.js';

const PESO_PROPIA = 4;
const PESO_CATEGORIA = 3;
const PESO_TEMA = 6;
// En estos tipos no se sabe qué responder al fondo: se da más sitio a lo que reacciona al tema.
const CATEGORIAS_ABIERTAS = ['otro', 'pregunta', 'haciendo'];

const TEMA_POR_ID = Object.fromEntries(TEMAS.map((t) => [t.id, t]));

/** Plantillas utilizables de un tono para una categoría: { principal, comodin, tema }. */
export function candidatos(tono, categoria, ctx, propias = []) {
  const render = (items, peso, extra = {}) =>
    items
      .map((p) => ({ id: p.id, texto: rellenar(p.texto, { ...ctx, ...extra }), peso }))
      .filter((p) => p.texto);
  const delTono = (propias ?? []).filter((p) => p.tono === tono.id && (p.categoria === categoria || p.categoria === 'any'));
  const principal = [...render(delTono, PESO_PROPIA), ...render(tono.t[categoria] ?? [], PESO_CATEGORIA)];
  const comodin = categoria === 'otro' ? [] : render(tono.t.otro ?? [], 1);
  const tema = [];
  for (const detectado of ctx.temas ?? []) {
    const def = TEMA_POR_ID[detectado.id];
    if (!def) continue;
    const items = def.p.flatMap(([tonos, texto], i) => (tonos.includes(tono.id) ? [{ id: `tema.${def.id}.${i}`, texto }] : []));
    tema.push(...render(items, PESO_TEMA, { palabra: detectado.palabra, opcionA: detectado.opcionA, opcionB: detectado.opcionB }));
  }
  return { principal, comodin, tema: sinRepetidos(tema) };
}

function sinRepetidos(lista) {
  const vistos = new Set();
  return lista.filter((p) => (vistos.has(p.texto) ? false : vistos.add(p.texto)));
}

function ordenar(lista, { recientes, rng, longitud }) {
  return lista
    .map((p) => {
      let w = p.peso * (recientes.has(p.id) ? 0.15 : 1);
      if (longitud === 'corta') w /= 1 + p.texto.length / 60;
      if (longitud === 'larga') w *= 1 + p.texto.length / 60;
      return { p, k: rng() * w };
    })
    .sort((a, b) => b.k - a.k)
    .map((x) => x.p);
}

/**
 * Elige `n` respuestas: primero las propias y las de la categoría, luego los comodines del tono
 * y, si ya se han agotado, las que ya se habían enseñado.
 */
export function elegir({ principal, comodin }, n, { recientes = new Set(), excluir = new Set(), rng = Math.random, longitud = 'media' } = {}) {
  const opciones = { recientes, rng, longitud };
  const libre = (p) => !excluir.has(p.id);
  const a = ordenar(sinRepetidos(principal.filter(libre)), opciones);
  const b = ordenar(sinRepetidos(comodin.filter(libre)), opciones);
  const c = ordenar(sinRepetidos([...principal, ...comodin].filter((p) => !libre(p))), opciones);
  return sinRepetidos([...a, ...b, ...c]).slice(0, n);
}

/** Respuestas de un solo tono; sirve para el botón «Otras». Las que reaccionan al tema van primero. */
export function respuestasDeTono(tono, categoria, ctx, { n = 3, ajustes = {}, propias = [], recientes = new Set(), excluir = new Set(), rng = Math.random } = {}) {
  const pool = candidatos(tono, categoria, ctx, propias);
  const opciones = { recientes, rng, longitud: ajustes.longitud };
  const cuota = Math.min(CATEGORIAS_ABIERTAS.includes(categoria) ? 2 : 1, n);
  const delTema = elegir({ principal: pool.tema.filter((p) => !excluir.has(p.id)), comodin: [] }, cuota, opciones);
  const usados = new Set([...excluir, ...delTema.map((p) => p.id)]);
  const textosTema = new Set(delTema.map((p) => p.texto));
  const resto = elegir(
    { principal: pool.principal.filter((p) => !textosTema.has(p.texto)), comodin: pool.comodin.filter((p) => !textosTema.has(p.texto)) },
    n - delTema.length,
    { ...opciones, excluir: usados },
  );
  return [...delTema, ...resto].map((p) => ({ id: p.id, texto: darFormato(aplicarJerga(p.texto, ajustes.jerga, rng), ajustes), tema: p.id.startsWith('tema.') }));
}

/** Genera las respuestas de todos los tonos activos para una categoría. */
export function generar({ categoria, ctx, ajustes = {}, propias = [], recientes = new Set(), rng = Math.random, n = 3 }) {
  const activos = ajustes.tonos ? new Set(ajustes.tonos) : null;
  const resultado = [];
  for (const tono of TONOS) {
    if (activos && !activos.has(tono.id)) continue;
    const respuestas = respuestasDeTono(tono, categoria, ctx, { n, ajustes, propias, recientes, rng });
    if (respuestas.length) resultado.push({ tono: tono.id, grupo: tono.grupo, respuestas });
  }
  return resultado;
}
