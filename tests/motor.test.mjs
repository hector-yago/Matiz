import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generar, respuestasDeTono, elegir } from '../js/motor.js';
import { TONO_POR_ID } from '../js/data/tonos.js';
import { crearRng } from '../js/texto.js';

const ctxNeutro = { otro: 'n', yo: 'm' };

test('genera respuestas por tono con ids únicos y sin repetir texto', () => {
  const r = generar({ categoria: 'saludo', ctx: ctxNeutro, rng: crearRng(7) });
  assert.ok(r.length >= 10, `solo ${r.length} tonos con respuestas`);
  for (const bloque of r) {
    assert.ok(bloque.respuestas.length >= 2, bloque.tono);
    assert.equal(new Set(bloque.respuestas.map((x) => x.texto)).size, bloque.respuestas.length);
  }
});

test('respeta los tonos activos', () => {
  const r = generar({ categoria: 'saludo', ctx: ctxNeutro, ajustes: { tonos: ['coqueto'] }, rng: crearRng(1) });
  assert.deepEqual(r.map((b) => b.tono), ['coqueto']);
});

test('«Otras» no repite lo que ya se enseñaba mientras queden plantillas', () => {
  const tono = TONO_POR_ID.coqueto;
  const primeras = respuestasDeTono(tono, 'saludo', ctxNeutro, { n: 3, rng: crearRng(5) });
  const excluir = new Set(primeras.map((x) => x.id));
  const otras = respuestasDeTono(tono, 'saludo', ctxNeutro, { n: 3, excluir, rng: crearRng(6) });
  assert.equal(otras.length, 3);
  assert.ok(otras.every((x) => !excluir.has(x.id)));
});

test('cuando se agota todo, vuelve a ofrecer lo ya visto antes que quedarse vacío', () => {
  const principal = [{ id: 'a', texto: 'A', peso: 3 }, { id: 'b', texto: 'B', peso: 3 }];
  const r = elegir({ principal, comodin: [] }, 3, { excluir: new Set(['a', 'b']), rng: crearRng(1) });
  assert.equal(r.length, 2);
});

test('los comodines solo entran si faltan plantillas de la categoría', () => {
  const principal = [{ id: 'a', texto: 'A', peso: 3 }, { id: 'b', texto: 'B', peso: 3 }, { id: 'c', texto: 'C', peso: 3 }];
  const comodin = [{ id: 'z', texto: 'Z', peso: 1 }];
  const r = elegir({ principal, comodin }, 3, { rng: crearRng(2) });
  assert.deepEqual(r.map((x) => x.id).sort(), ['a', 'b', 'c']);
});

test('las recientes salen menos', () => {
  const principal = Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, texto: `T${i}`, peso: 3 }));
  const recientes = new Set(['p0', 'p1', 'p2']);
  let recientesElegidas = 0;
  for (let s = 0; s < 200; s++) {
    recientesElegidas += elegir({ principal, comodin: [] }, 3, { recientes, rng: crearRng(s) }).filter((x) => recientes.has(x.id)).length;
  }
  assert.ok(recientesElegidas < 200 * 3 * 0.3, `salieron demasiadas recientes: ${recientesElegidas}`);
});

test('usa los huecos del mensaje: día y actividad', () => {
  const ctx = { ...ctxNeutro, dia: 'mañana', actividad: 'cenar' };
  const todas = [];
  for (let s = 0; s < 30; s++) todas.push(...respuestasDeTono(TONO_POR_ID.cercano, 'plan', ctx, { n: 3, rng: crearRng(s) }).map((r) => r.texto));
  assert.ok(todas.some((t) => t.includes('cenar')), 'ninguna usa la actividad');
  assert.ok(todas.every((t) => !/[{}]/.test(t)));
});

test('las plantillas propias entran en el reparto y tienen prioridad', () => {
  const propias = [{ id: 'propia.1', tono: 'coqueto', categoria: 'any', texto: 'Mi frase de {nombre}' }];
  let vistas = 0;
  for (let s = 0; s < 40; s++) {
    const r = respuestasDeTono(TONO_POR_ID.coqueto, 'saludo', { ...ctxNeutro, nombre: 'Eva' }, { n: 3, propias, rng: crearRng(s) });
    if (r.some((x) => x.texto === 'Mi frase de Eva')) vistas++;
  }
  assert.ok(vistas > 15, `la propia solo salió ${vistas}/40`);
});

test('sin emojis: ninguna respuesta los lleva', () => {
  const r = generar({ categoria: 'cumplido', ctx: { ...ctxNeutro, otro: 'f' }, ajustes: { emojis: false }, rng: crearRng(3) });
  for (const b of r) for (const x of b.respuestas) assert.ok(!/\p{Extended_Pictographic}/u.test(x.texto), x.texto);
});

test('jerga a veces: algunas respuestas llevan la expresión', () => {
  const ajustes = { jerga: { frecuencia: 'siempre', inicio: ['Ey'], fin: [] } };
  const r = generar({ categoria: 'saludo', ctx: ctxNeutro, ajustes, rng: crearRng(4) });
  assert.ok(r.every((b) => b.respuestas.every((x) => x.texto.startsWith('Ey,'))));
});
