// Service worker (perfiles/web-spa/pwa.md): sin conexión. Red primero y caché de respaldo. SHELL = todos los ficheros que publica la app (un test lo comprueba).
// js/vendor/ocr (≈9 MB) no va en SHELL: se guarda en caché la primera vez que se usa el lector de capturas, y desde entonces funciona sin conexión.
const VERSION = '0.2.0'; // sincronizado por tools/sync-version.mjs
const CACHE = `matiz-${VERSION}`;
const SHELL = [
  './',
  'index.html',
  'css/styles.css',
  'js/almacen.js',
  'js/analisis.js',
  'js/app.js',
  'js/clasificar.js',
  'js/data/amistad.js',
  'js/data/citas.js',
  'js/data/delicadas.js',
  'js/data/ligar.js',
  'js/data/pareja.js',
  'js/data/temas.js',
  'js/data/tonos.js',
  'js/extraer.js',
  'js/iconos.js',
  'js/motor.js',
  'js/ocr-lineas.js',
  'js/ocr.js',
  'js/plantillas.js',
  'js/texto.js',
  'js/version.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('matiz-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))),
  );
});
