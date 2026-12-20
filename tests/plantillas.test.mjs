import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rellenar, aplicarJerga, darFormato, requisitos } from '../js/plantillas.js';
import { quitarEmojis, crearRng } from '../js/texto.js';

test('rellena huecos y pone mayúscula inicial', () => {
  assert.equal(rellenar('Hola, {nombre}', { nombre: 'ana' }), 'Hola, Ana');
  assert.equal(rellenar('{dia} puede ser', { dia: 'mañana' }), 'Mañana puede ser');
});

test('descarta la plantilla si falta un dato', () => {
  assert.equal(rellenar('Hola, {nombre}', {}), null);
  assert.equal(rellenar('Hola, {nombre}', { nombre: '  ' }), null);
  assert.equal(rellenar('A {actividad}', { dia: 'hoy' }), null);
});

test('género de la otra persona: femenino, masculino y neutro', () => {
  assert.equal(rellenar('Qué [guapo|guapa]', { otro: 'f' }), 'Qué guapa');
  assert.equal(rellenar('Qué [guapo|guapa]', { otro: 'm' }), 'Qué guapo');
  assert.equal(rellenar('Qué [guapo|guapa]', { otro: 'n' }), null);
  assert.equal(rellenar('Hola', { otro: 'n' }), 'Hola');
});

test('género propio con <a|b>', () => {
  assert.equal(rellenar('Quiero ser <sincero|sincera>', { yo: 'f' }), 'Quiero ser sincera');
  assert.equal(rellenar('Quiero ser <sincero|sincera>', { yo: 'm' }), 'Quiero ser sincero');
});

test('requisitos de una plantilla', () => {
  assert.deepEqual([...requisitos('{nombre} a {actividad} [x|y]')].sort(), ['actividad', 'genero', 'nombre']);
});

test('quita emojis y arregla espacios', () => {
  assert.equal(quitarEmojis('Hola 😊 ¿qué tal? 😏'), 'Hola. ¿qué tal?');
  assert.equal(darFormato('Hola 😊', { emojis: false }), 'Hola');
  assert.equal(darFormato('Hola 😊', { emojis: true }), 'Hola 😊');
});

test('jerga: nunca no toca; siempre añade al principio y al final', () => {
  const rng = crearRng(1);
  const jerga = { frecuencia: 'nunca', inicio: ['Ey'], fin: ['jajaja'] };
  assert.equal(aplicarJerga('Me apunto.', jerga, rng), 'Me apunto.');
  assert.equal(aplicarJerga('Me apunto.', { ...jerga, frecuencia: 'siempre' }, rng), 'Ey, me apunto. jajaja');
});

test('jerga: no baja a minúscula una sigla ni un nombre propio seguido de mayúscula', () => {
  const j = { frecuencia: 'siempre', inicio: ['Mira'], fin: [] };
  assert.equal(aplicarJerga('OK, me apunto', j, crearRng(2)), 'Mira, OK, me apunto');
});

test('jerga: sin expresiones configuradas no cambia nada', () => {
  assert.equal(aplicarJerga('Hola', { frecuencia: 'siempre', inicio: [], fin: [] }, crearRng(3)), 'Hola');
});

test('un dato al principio de una frase lleva mayúscula', () => {
  assert.equal(rellenar('Me apetece mucho. {dia} me va genial', { dia: 'mañana' }), 'Me apetece mucho. Mañana me va genial');
});

test('al quitar emojis entre frases queda un punto, no dos frases pegadas', () => {
  assert.equal(quitarEmojis('Me gusta cómo suena eso 😊 Dime cuándo y allí estoy'), 'Me gusta cómo suena eso. Dime cuándo y allí estoy');
  assert.equal(quitarEmojis('Qué guapo 😏'), 'Qué guapo');
});

test('una pregunta tras coma no se pone en mayúscula', () => {
  assert.equal(rellenar('Te lo cuento mejor tomando algo, ¿te parece?', {}), 'Te lo cuento mejor tomando algo, ¿te parece?');
});
