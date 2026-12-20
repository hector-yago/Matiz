// Junta todo lo que Matiz entiende de un mensaje: bloque al que responde, tipo, temas, día y actividad. Puro.
import { CATEGORIAS, clasificar, ultimoBloque } from './clasificar.js';
import { extraer, extraerTemas } from './extraer.js';

export function analizar(texto) {
  const bloque = ultimoBloque(texto);
  const { categoria, puntuaciones } = clasificar(texto);
  const { dia, actividad } = extraer(bloque);
  return { bloque, categoria, puntuaciones, temas: extraerTemas(bloque), dia, actividad };
}

/** Frases cortas para enseñar al usuario lo que se ha entendido. */
export function describir(a, categoriaElegida = null) {
  const id = categoriaElegida ?? a.categoria;
  const nombre = CATEGORIAS.find((c) => c.id === id)?.nombre ?? '';
  const partes = [`Tipo: ${nombre}${categoriaElegida ? ' (elegido por ti)' : ''}`];
  if (a.temas.length) partes.push(`Temas: ${a.temas.map((t) => (t.palabra ? `${t.nombre} («${t.palabra}»)` : t.nombre)).join(', ')}`);
  if (a.dia) partes.push(`Día: ${a.dia}`);
  if (a.actividad) partes.push(`Plan: ${a.actividad}`);
  return partes;
}
