import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TONOS, GRUPOS } from '../js/data/tonos.js';
import { IDS_CATEGORIA } from '../js/clasificar.js';
import { rellenar } from '../js/plantillas.js';

const plantillas = TONOS.flatMap((t) => Object.entries(t.t).flatMap(([cat, ps]) => ps.map((p) => ({ tono: t.id, cat, ...p }))));
const CTX_TODO = { nombre: 'Ana', dia: 'mañana', actividad: 'cenar', otro: 'f', yo: 'm', palabra: 'x', opcionA: 'a', opcionB: 'b' };

test('ids de tono y de plantilla únicos', () => {
  assert.equal(new Set(TONOS.map((t) => t.id)).size, TONOS.length);
  assert.equal(new Set(plantillas.map((p) => p.id)).size, plantillas.length);
});

test('cada tono pertenece a un grupo existente y tiene nombre y descripción', () => {
  const grupos = new Set(GRUPOS.map((g) => g.id));
  for (const t of TONOS) {
    assert.ok(grupos.has(t.grupo), t.id);
    assert.ok(t.nombre && t.desc, t.id);
  }
  for (const g of GRUPOS) assert.ok(TONOS.some((t) => t.grupo === g.id), `grupo vacío ${g.id}`);
});

test('solo se usan categorías conocidas y todos los tonos tienen comodines «otro»', () => {
  for (const t of TONOS) {
    for (const cat of Object.keys(t.t)) assert.ok(IDS_CATEGORIA.includes(cat), `${t.id}: ${cat}`);
    assert.ok((t.t.otro?.length ?? 0) >= 3, `${t.id} necesita al menos 3 comodines`);
  }
});

test('no queda ningún hueco ni marca sin resolver al rellenar con todos los datos', () => {
  for (const p of plantillas) {
    const f = rellenar(p.texto, CTX_TODO);
    assert.ok(f, `no se puede rellenar ${p.id}`);
    assert.ok(!/[{}[\]<>|]/.test(f), `marca sin resolver en ${p.id}: ${f}`);
  }
});

test('paréntesis y marcas están equilibrados', () => {
  for (const p of plantillas) {
    for (const [a, b] of [['{', '}'], ['[', ']'], ['<', '>']]) {
      assert.equal(p.texto.split(a).length, p.texto.split(b).length, `${p.id}: ${a}${b}`);
    }
  }
});

test('no hay formas «o/a» sueltas: el género va con [x|y] o <x|y>', () => {
  for (const p of plantillas) assert.ok(!/\b\p{L}+\/\p{L}\b/u.test(p.texto), `${p.id}: ${p.texto}`);
});

test('con género neutro y sin datos, cada categoría tiene respuestas en al menos 5 tonos', () => {
  const ctx = { otro: 'n', yo: 'm' };
  for (const cat of IDS_CATEGORIA) {
    const tonos = TONOS.filter((t) => (t.t[cat] ?? []).some((p) => rellenar(p.texto, ctx)));
    assert.ok(tonos.length >= 5, `${cat}: solo ${tonos.length} tonos`);
  }
});

test('la categoría «plan» siempre deja al menos 2 plantillas sin huecos en los tonos que la tienen', () => {
  for (const t of TONOS.filter((x) => x.t.plan)) {
    const sin = t.t.plan.filter((p) => rellenar(p.texto, { otro: 'n', yo: 'm' }));
    assert.ok(sin.length >= 2, `${t.id}: ${sin.length}`);
  }
});

test('textos sin dobles espacios, sin espacios sobrantes y de longitud razonable', () => {
  for (const p of plantillas) {
    assert.equal(p.texto, p.texto.trim(), p.id);
    assert.ok(!/ {2}/.test(p.texto), p.id);
    assert.ok(p.texto.length <= 220, `${p.id} es muy larga (${p.texto.length})`);
  }
});
