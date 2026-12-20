import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clasificar, ultimoBloque, limpiar } from '../js/clasificar.js';
import { extraer } from '../js/extraer.js';

const casos = [
  ['Hola, ¿qué tal?', 'saludo'],
  ['Buenos días guapa', 'saludo'],
  ['Qué haces hoy?', 'haciendo'],
  ['Y qué planes tienes para el finde?', 'haciendo'],
  ['Me caes genial, de verdad', 'cumplido'],
  ['Eres muy guapo', 'cumplido'],
  ['¿Te apetece que quedemos mañana a cenar?', 'plan'],
  ['Hola! Estás libre esta noche?', 'plan'],
  ['jajajaja', 'risa'],
  ['Jajaja 😂', 'risa'],
  ['😂😂', 'risa'],
  ['vale', 'seco'],
  ['Ok', 'seco'],
  ['Perdona la tardanza, estaba liado', 'silencio'],
  ['Cuánto tiempo!', 'silencio'],
  ['Buenas noches, me voy a dormir', 'noche'],
  ['Te echo de menos', 'afecto'],
  ['Mira esta foto que me hice', 'foto'],
  ['Estoy fatal, qué día más horrible', 'animo'],
  ['¿Tú qué opinas de eso?', 'pregunta'],
  ['La verdad es que el tiempo está raro', 'otro'],
  ['', 'otro'],
];

for (const [texto, esperada] of casos) {
  test(`clasifica «${texto}» como ${esperada}`, () => {
    assert.equal(clasificar(texto).categoria, esperada);
  });
}

test('limpia horas y marcas de una captura y se queda con el final', () => {
  const captura = 'Ayer\nHola\n21:34\nQué haces mañana?\n21:35 ✓✓\nEscribiendo...';
  assert.deepEqual(limpiar(captura), ['Hola', 'Qué haces mañana?']);
  assert.equal(ultimoBloque(captura), 'Hola\nQué haces mañana?');
});

test('un mensaje largo con una risa no se clasifica como risa', () => {
  assert.notEqual(clasificar('jaja pues mañana tengo examen y no sé si me da tiempo a estudiar todo').categoria, 'risa');
});

test('extrae día y actividad', () => {
  assert.deepEqual(extraer('¿Cenamos mañana?'), { dia: 'mañana', actividad: 'cenar' });
  assert.deepEqual(extraer('Vamos a tomar un café el sábado'), { dia: 'el sábado', actividad: 'un café' });
  assert.deepEqual(extraer('hola'), { dia: null, actividad: null });
  assert.equal(extraer('Nos vemos pasado mañana').dia, 'pasado mañana');
});
