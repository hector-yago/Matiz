// Prueba de extremo a extremo en Edge/Chrome headless (sin dependencias: CDP por WebSocket de Node 22).
// Uso: node tests/e2e/e2e.mjs [--shots=carpeta]
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) throw new Error('No hay Edge ni Chrome instalados.');
const shots = process.argv.find((a) => a.startsWith('--shots='))?.slice(8);
if (shots) mkdirSync(shots, { recursive: true });

const PORT = 8199;
const CDP = 9335;
const profile = mkdtempSync(join(tmpdir(), 'matiz-e2e-'));
const server = spawn(process.execPath, ['serve.mjs', String(PORT)], { stdio: 'ignore' });
const proc = spawn(browser, [`--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, '--headless=new', '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cleanup = () => { proc.kill(); server.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch { /* en uso */ } };
process.on('exit', cleanup);

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* aún arrancando */ }
    await sleep(250);
  }
  throw new Error('No se pudo conectar con el navegador.');
}

const ws = new WebSocket(await connect());
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const errores = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errores.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const i = ++id;
  pending.set(i, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});
const evaluate = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const goto = async (url) => { await send('Page.navigate', { url }); await sleep(1200); };
const shot = async (name) => {
  if (!shots) return;
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shots, `${name}.png`), Buffer.from(data, 'base64'));
};
const text = () => evaluate('document.body.innerText');
const clickText = (t, scope = 'document') => evaluate(`(() => { const b = [...${scope}.querySelectorAll('button')].find((x) => x.textContent.trim() === ${JSON.stringify(t)}); if (!b) throw new Error('No hay botón ' + ${JSON.stringify(t)}); b.click(); })()`);
const type = (sel, value, ev = 'input') => evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.focus(); e.value = ${JSON.stringify(value)}; e.dispatchEvent(new Event(${JSON.stringify(ev)}, { bubbles: true })); })()`);
const count = (sel) => evaluate(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
const respuestas = () => evaluate("[...document.querySelectorAll('.respuesta p:not(.etiqueta)')].map((p) => p.textContent)");

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const base = `http://localhost:${PORT}/`;

  // 1. Arranque
  await goto(base);
  assert.match(await text(), /Matiz/);
  assert.match(await text(), /Mensaje recibido/);
  await shot('01-inicio');

  // 2. Mensaje de plan → respuestas por tono, con día y actividad
  await clickText('Ella');
  await type('#mensaje', '¿Te apetece que quedemos mañana a cenar?');
  assert.match(await text(), /Respondo a: «¿Te apetece que quedemos mañana a cenar\?»/);
  assert.match(await text(), /Tipo: Plan o cita · Día: mañana · Plan: cenar/);
  await clickText('Ver respuestas');
  await sleep(300);
  assert.match(await text(), /Respuestas · Plan o cita/);
  assert.ok((await count('.tono')) >= 12, 'faltan tonos');
  assert.ok((await count('.respuesta')) >= 30, 'faltan respuestas');
  const primeras = await respuestas();
  assert.ok(primeras.every((t) => !/[{}[\]<>]/.test(t)), 'quedan marcas sin resolver');
  await shot('02-respuestas');

  // 3. «Otras» cambia las respuestas de un tono
  const antes = await evaluate("[...document.querySelector('.tono').querySelectorAll('.respuesta p:not(.etiqueta)')].map((p) => p.textContent).join('|')");
  await evaluate("document.querySelector('.tono button[aria-label^=\"Otras\"]').click()");
  const despues = await evaluate("[...document.querySelector('.tono').querySelectorAll('.respuesta p:not(.etiqueta)')].map((p) => p.textContent).join('|')");
  assert.notEqual(antes, despues);

  // 3b. Un tema del mensaje se cita en las respuestas
  await type('#mensaje', 'Estoy con mi perro, ¿prefieres sushi o pizza?');
  assert.match(await text(), /Temas: .*Elegir entre dos/);
  await clickText('Ver respuestas');
  await sleep(300);
  assert.ok((await count('.respuesta .etiqueta')) >= 10, 'faltan respuestas de tema');
  const citan = await evaluate("[...document.querySelectorAll('.respuesta')].filter((r) => r.querySelector('.etiqueta') && /sushi/i.test(r.textContent) && /pizza/i.test(r.textContent)).length");
  assert.ok(citan >= 3, 'no se citan las dos opciones');
  await shot('02b-tema');

  // 4. Favoritos
  await evaluate("document.querySelector('.respuesta button[aria-label^=\"Guardar\"]').click()");
  await clickText('Favoritos', "document.querySelector('nav')");
  assert.equal(await count('ul.lista li'), 1);
  await shot('03-favoritos');
  await evaluate("document.querySelector('ul.lista button[aria-label^=\"Quitar\"]').click()");
  assert.equal(await count('ul.lista li'), 0);

  // 5. Jerga propia y emojis
  await clickText('Ajustes', "document.querySelector('nav')");
  await evaluate("(() => { const s = document.querySelector('#j-frec'); s.value = 'siempre'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await type('#j-ini', 'Ey', 'change');
  await evaluate("(() => { const s = document.querySelector('#a-emoji'); s.value = 'no'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await shot('04-ajustes');
  await clickText('Respuestas', "document.querySelector('nav')");
  await clickText('Ver respuestas');
  const conJerga = await respuestas();
  assert.ok(conJerga.every((t) => t.startsWith('Ey,')), `la jerga no se aplica a todas: ${conJerga.filter((t) => !t.startsWith('Ey,')).slice(0, 3).join(' | ')}`);
  assert.ok(conJerga.every((t) => !/\p{Extended_Pictographic}/u.test(t)), 'quedan emojis');

  // 6. Plantilla propia
  await clickText('Ajustes', "document.querySelector('nav')");
  await type('#p-texto', 'Mi frase única para {nombre}');
  await clickText('Añadir');
  assert.match(await text(), /Mi frase única/);

  // 7. Persistencia tras recargar
  await goto(base);
  await clickText('Ajustes', "document.querySelector('nav')");
  assert.match(await text(), /Mi frase única/);
  assert.equal(await evaluate("document.querySelector('#j-ini').value"), 'Ey');

  // 8. Lector de capturas (OCR en el navegador): una captura sintética con un mensaje a la izquierda y uno a la derecha
  await clickText('Respuestas', "document.querySelector('nav')");
  const resultadoOcr = await evaluate(`(async () => {
    const c = document.createElement('canvas'); c.width = 800; c.height = 500;
    const g = c.getContext('2d');
    g.fillStyle = '#ece5dd'; g.fillRect(0, 0, 800, 500);
    g.fillStyle = '#fff'; g.fillRect(20, 60, 520, 70);
    g.fillStyle = '#dcf8c6'; g.fillRect(400, 200, 380, 70);
    g.fillStyle = '#000'; g.font = '34px Arial';
    g.fillText('Quedamos mañana a cenar?', 40, 108);
    g.fillText('Vale dime la hora', 420, 248);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'captura.png', { type: 'image/png' }));
    const input = document.querySelector('input[type=file]');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 180; i++) {
      await new Promise((r) => setTimeout(r, 500));
      const t = document.querySelector('#mensaje').value;
      if (t && document.querySelector('.respuesta')) return { texto: t, estado: document.querySelector('#estado')?.textContent };
      const e = document.querySelector('#estado');
      if (e?.classList.contains('error')) return { texto: '', estado: e.textContent };
    }
    return { texto: '', estado: 'tiempo agotado' };
  })()`);
  assert.ok(resultadoOcr.texto, `OCR sin texto: ${resultadoOcr.estado}`);
  assert.match(resultadoOcr.texto, /Quedamos/i);
  assert.doesNotMatch(resultadoOcr.texto, /dime la hora/i, 'se ha colado el mensaje propio');
  await shot('05-ocr');

  // 9. Sin conexión: el service worker sirve la app y el OCR ya usado
  await evaluate('navigator.serviceWorker.ready.then(() => true)');
  await sleep(500);
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await goto(base);
  assert.match(await text(), /Mensaje recibido/);
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

  assert.deepEqual(errores, [], `Excepciones en la página: ${errores.join(' | ')}`);
  console.log('e2e OK');
} finally {
  cleanup();
}
