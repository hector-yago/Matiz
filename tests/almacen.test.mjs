import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as a from '../js/almacen.js';

const memoria = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};

test('estado inicial si no hay nada guardado o está corrupto', () => {
  const s = memoria();
  assert.deepEqual(a.cargar(s), a.estadoInicial());
  s.setItem(a.CLAVE, '{no es json');
  const w = console.warn;
  console.warn = () => {};
  try {
    assert.deepEqual(a.cargar(s), a.estadoInicial());
  } finally {
    console.warn = w;
  }
});

test('guardar y cargar conserva los datos', () => {
  const s = memoria();
  let e = a.estadoInicial();
  e = a.anadirFavorito(e, { texto: 'Hola', tono: 'coqueto' });
  e = a.anadirPropia(e, { tono: 'colega', categoria: 'saludo', texto: 'Ey, ¿qué pasa?' });
  a.guardar(s, e);
  const c = a.cargar(s);
  assert.equal(c.favoritos[0].texto, 'Hola');
  assert.equal(c.propias[0].texto, 'Ey, ¿qué pasa?');
});

test('normalizar descarta basura y recorta', () => {
  const e = a.normalizar({
    ajustes: { tonos: ['coqueto', 'no-existe'], n: 9, yo: 'x', longitud: 'enorme', jerga: { frecuencia: 'mucho', inicio: ['  Ey  ', 5, ''], fin: 'no' } },
    conversacion: { nombre: 'x'.repeat(100), otro: 'q' },
    favoritos: [{ texto: '' }, { texto: 'ok', tono: 'zzz' }],
    propias: [{ tono: 'nope', texto: 'x' }, { tono: 'coqueto', categoria: 'rara', texto: 'bien' }],
    recientes: ['a', 3, ''],
  });
  assert.deepEqual(e.ajustes.tonos, ['coqueto']);
  assert.equal(e.ajustes.n, 3);
  assert.equal(e.ajustes.yo, 'm');
  assert.equal(e.ajustes.longitud, 'media');
  assert.equal(e.ajustes.jerga.frecuencia, 'aveces');
  assert.deepEqual(e.ajustes.jerga.inicio, ['Ey']);
  assert.deepEqual(e.ajustes.jerga.fin, []);
  assert.equal(e.conversacion.nombre.length, 40);
  assert.equal(e.conversacion.otro, 'n');
  assert.equal(e.favoritos.length, 1);
  assert.equal(e.favoritos[0].tono, '');
  assert.equal(e.propias.length, 1);
  assert.equal(e.propias[0].categoria, 'any');
  assert.deepEqual(e.recientes, ['a']);
});

test('favoritos sin duplicados y se pueden quitar', () => {
  let e = a.estadoInicial();
  e = a.anadirFavorito(e, { texto: 'Hola', tono: 'coqueto' });
  e = a.anadirFavorito(e, { texto: 'Hola', tono: 'coqueto' });
  assert.equal(e.favoritos.length, 1);
  e = a.quitarFavorito(e, 'Hola');
  assert.equal(e.favoritos.length, 0);
});

test('recientes con tope y sin duplicados', () => {
  let e = a.estadoInicial();
  e = a.marcarUsadas(e, Array.from({ length: 120 }, (_, i) => `x${i}`));
  assert.equal(e.recientes.length, 90);
  e = a.marcarUsadas(e, ['x119']);
  assert.equal(e.recientes.filter((r) => r === 'x119').length, 1);
});

test('exportar e importar son inversos; rechaza ficheros ajenos', () => {
  let e = a.estadoInicial();
  e = a.anadirFavorito(e, { texto: 'Hola', tono: 'coqueto' });
  const e2 = a.importar(a.exportar(e));
  assert.deepEqual(e2.favoritos.map((f) => f.texto), ['Hola']);
  assert.throws(() => a.importar('{"x":1}'), /no es una copia de Matiz/);
  assert.throws(() => a.importar('nada'), /JSON/);
  assert.throws(() => a.importar(JSON.stringify({ app: 'matiz', esquema: 99 })), /más nueva/);
});

test('plantilla propia: borra por id y rechaza tono inexistente', () => {
  let e = a.estadoInicial();
  e = a.anadirPropia(e, { tono: 'nope', categoria: 'any', texto: 'x' });
  assert.equal(e.propias.length, 0);
  e = a.anadirPropia(e, { tono: 'coqueto', categoria: 'any', texto: 'x' });
  e = a.borrarPropia(e, e.propias[0].id);
  assert.equal(e.propias.length, 0);
});
