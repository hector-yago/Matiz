import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const raiz = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const sw = readFileSync(join(raiz, 'sw.js'), 'utf8');
const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
const shell = [...sw.slice(sw.indexOf('const SHELL'), sw.indexOf('];')).matchAll(/'([^']+)'/g)].map((m) => m[1]);

function ficheros(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? ficheros(p) : [p];
  });
}

test('el shell del service worker incluye todo lo que publica la app (salvo el OCR, que se guarda al usarlo)', () => {
  const publicados = ['css', 'js', 'icons']
    .flatMap((d) => ficheros(join(raiz, d)))
    .map((p) => relative(raiz, p).split(sep).join('/'))
    .filter((p) => !p.startsWith('js/vendor/ocr/'));
  for (const f of publicados) assert.ok(shell.includes(f), `falta en SHELL: ${f}`);
  for (const f of shell.filter((x) => x !== './')) assert.ok(publicados.includes(f) || ['index.html', 'manifest.webmanifest'].includes(f), `SHELL apunta a algo que no existe: ${f}`);
});

test('la versión del service worker coincide con package.json', () => {
  assert.match(sw, new RegExp(`const VERSION = '${pkg.version.replace(/\./g, '\\.')}'`));
  assert.match(readFileSync(join(raiz, 'js/version.js'), 'utf8'), new RegExp(`'${pkg.version.replace(/\./g, '\\.')}'`));
});

test('el OCR vendorizado está completo', () => {
  const ocr = readdirSync(join(raiz, 'js/vendor/ocr'));
  for (const f of ['tesseract.min.js', 'worker.min.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-lstm.wasm.js', 'spa.traineddata.gz']) {
    assert.ok(ocr.includes(f), `falta ${f}`);
  }
});

test('el manifest tiene lo que exige el estándar PWA', () => {
  const m = JSON.parse(readFileSync(join(raiz, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) assert.ok(statSync(join(raiz, i.src)).isFile(), i.src);
});
