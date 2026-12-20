import { test } from 'node:test';
import assert from 'node:assert/strict';
import TEMAS from '../js/data/temas.js';
import { TONOS } from '../js/data/tonos.js';
import { rellenar } from '../js/plantillas.js';
import { extraerTemas, extraerEleccion } from '../js/extraer.js';
import { analizar, describir } from '../js/analisis.js';
import { generar, respuestasDeTono } from '../js/motor.js';
import { TONO_POR_ID } from '../js/data/tonos.js';
import { crearRng } from '../js/texto.js';

const ids = (texto) => extraerTemas(texto).map((t) => t.id);

test('detecta temas por palabra y por frase', () => {
  assert.deepEqual(ids('Estoy en el trabajo con una reunión eterna'), ['trabajo']);
  assert.deepEqual(ids('Hoy me apetece una pizza'), ['comida']);
  assert.ok(ids('Mañana me voy de viaje a Lisboa').includes('viaje'));
  assert.deepEqual(ids('Mi perro se ha comido un calcetín'), ['mascota']);
  assert.ok(ids('Hoy llueve un montón').includes('tiempo'));
  assert.ok(ids('¿A qué te dedicas?').includes('sobreti'));
  assert.ok(ids('Muchas gracias por todo').includes('gracias'));
  assert.ok(ids('Luego hablamos que me tengo que ir').includes('despedida'));
  assert.deepEqual(ids('Hola'), []);
});

test('guarda la palabra original en singular para citarla', () => {
  const [t] = extraerTemas('Qué ganas de unas Pizzas');
  assert.equal(t.palabra, 'pizza');
  const [m] = extraerTemas('Mis perros me tienen loca');
  assert.equal(m.palabra, 'perro');
});

test('preguntas de elegir entre dos', () => {
  assert.deepEqual(extraerEleccion('¿Prefieres playa o montaña?'), { opcionA: 'playa', opcionB: 'montaña' });
  assert.deepEqual(extraerEleccion('Y tú qué eliges, cine o teatro?'), { opcionA: 'cine', opcionB: 'teatro' });
  assert.deepEqual(extraerEleccion('Qué prefieres, la playa o la montaña?'), { opcionA: 'playa', opcionB: 'montaña' });
  assert.equal(extraerEleccion('¿Vienes o no?'), null);
  assert.equal(extraerEleccion('Hola, ¿qué tal?'), null);
});

test('análisis completo del último mensaje', () => {
  const a = analizar('Hola\n21:30\n¿Cenamos mañana? Prefiero sushi o pizza?');
  assert.equal(a.categoria, 'plan');
  assert.equal(a.dia, 'mañana');
  assert.equal(a.actividad, 'cenar');
  assert.ok(a.temas.some((t) => t.id === 'eleccion'));
  const texto = describir(a).join(' | ');
  assert.match(texto, /Tipo: Plan o cita/);
  assert.match(texto, /Elegir entre dos/);
});

test('describir marca el tipo elegido a mano', () => {
  assert.match(describir(analizar('hola'), 'plan').join(' '), /elegido por ti/);
});

test('cada tema tiene id único, 8 o más plantillas y tonos reales', () => {
  assert.equal(new Set(TEMAS.map((t) => t.id)).size, TEMAS.length);
  const tonos = new Set(TONOS.map((t) => t.id));
  for (const tema of TEMAS) {
    assert.ok(tema.p.length >= 8, `${tema.id}: ${tema.p.length}`);
    for (const [ts, texto] of tema.p) {
      assert.ok(ts.length && ts.every((t) => tonos.has(t)), `${tema.id}: tono desconocido en «${texto}»`);
      const f = rellenar(texto, { otro: 'f', yo: 'm', palabra: 'x', opcionA: 'a', opcionB: 'b', nombre: 'Ana', dia: 'hoy', actividad: 'cenar' });
      assert.ok(f && !/[{}[\]<>|]/.test(f), `${tema.id}: ${texto}`);
      assert.ok(!/\b\p{L}+\/\p{L}\b/u.test(texto), `${tema.id}: forma o/a en «${texto}»`);
      assert.ok(texto.length <= 220, `${tema.id}: muy larga «${texto}»`);
    }
  }
});

test('un tema sin palabra no usa plantillas con {palabra}', () => {
  for (const tema of TEMAS) {
    const sin = tema.p.filter(([, t]) => !/\{palabra\}/.test(t));
    if (tema.palabras.length === 0) assert.equal(sin.length, tema.p.length, tema.id);
  }
});

test('las respuestas citan lo que dice el mensaje', () => {
  const a = analizar('Me han regalado un gatito, es adorable');
  const ctx = { otro: 'n', yo: 'm', temas: a.temas };
  const todas = [];
  for (let s = 0; s < 20; s++) todas.push(...respuestasDeTono(TONO_POR_ID.coqueto, a.categoria, ctx, { n: 3, rng: crearRng(s) }));
  assert.ok(todas.some((r) => r.tema && /gatito/.test(r.texto)), 'ninguna cita «gatito»');
});

test('con tema detectado, cada tono con plantillas de ese tema enseña al menos una', () => {
  const a = analizar('Hoy tengo un examen importante');
  const r = generar({ categoria: a.categoria, ctx: { otro: 'n', yo: 'm', temas: a.temas }, rng: crearRng(11) });
  const conTema = r.filter((b) => b.respuestas.some((x) => x.tema)).map((b) => b.tono);
  assert.ok(conTema.length >= 9, `solo ${conTema.length} tonos con respuesta de tema`);
  assert.ok(!conTema.includes('rechazo'));
});

test('«Otras» da otra respuesta de tema y no repite la anterior', () => {
  const a = analizar('Me encanta el sushi');
  const ctx = { otro: 'n', yo: 'm', temas: a.temas };
  const tono = TONO_POR_ID.coqueto;
  const uno = respuestasDeTono(tono, a.categoria, ctx, { n: 3, rng: crearRng(1) });
  const excluir = new Set(uno.map((x) => x.id));
  const dos = respuestasDeTono(tono, a.categoria, ctx, { n: 3, excluir, rng: crearRng(2) });
  assert.ok(dos.every((x) => !excluir.has(x.id) || !x.tema));
});

test('el eco de una pregunta «X o Y» aparece en las respuestas', () => {
  const a = analizar('¿Qué prefieres, playa o montaña?');
  const r = generar({ categoria: a.categoria, ctx: { otro: 'n', yo: 'm', temas: a.temas }, rng: crearRng(5) });
  const textos = r.flatMap((b) => b.respuestas.map((x) => x.texto));
  assert.ok(textos.some((t) => /playa/i.test(t) && /monta/i.test(t)), 'no cita las dos opciones');
});
