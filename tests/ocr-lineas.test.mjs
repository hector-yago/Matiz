import { test } from 'node:test';
import assert from 'node:assert/strict';
import { separarLineas } from '../js/ocr-lineas.js';

test('separa las burbujas de la izquierda (recibidas) de las de la derecha (mías)', () => {
  const lineas = [
    { text: 'Hola guapo', bbox: { x0: 40, x1: 300 } },
    { text: 'Hola! qué tal', bbox: { x0: 620, x1: 980 } },
    { text: ' Qué haces mañana? ', bbox: { x0: 45, x1: 420 } },
    { text: '', bbox: { x0: 10, x1: 20 } },
  ];
  const r = separarLineas(lineas, 1000);
  assert.equal(r.recibido, 'Hola guapo\nQué haces mañana?');
  assert.equal(r.todo.split('\n').length, 3);
});

test('entradas vacías o sin caja no rompen', () => {
  assert.deepEqual(separarLineas(undefined, 100), { recibido: '', todo: '' });
  assert.deepEqual(separarLineas([{ text: 'a' }], 100), { recibido: '', todo: '' });
});
