// Genera el logo (SVG) y los iconos PNG de la PWA sin dependencias: una burbuja de chat con una onda (el «matiz»)
// sobre degradado índigo→violeta. Uso: node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const outDir = new URL('../icons/', import.meta.url);
mkdirSync(outDir, { recursive: true });

const C1 = [0x5b, 0x5b, 0xd6];
const C2 = [0x8b, 0x5c, 0xf6];
const WHITE = [255, 255, 255];
const ONDA_COLOR = '#6f5bdf';

const BURBUJA = { x0: 0.2, x1: 0.8, y0: 0.27, y1: 0.64, r: 0.11 };
const COLA = [[0.3, 0.62], [0.3, 0.77], [0.47, 0.62]];
const ONDA = Array.from({ length: 25 }, (_, i) => {
  const t = i / 24;
  return [0.31 + t * 0.38, 0.455 + Math.sin(t * Math.PI * 2) * 0.055];
});
const ONDA_W = 0.05;

function segDist(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inBurbuja(x, y) {
  const { x0, x1, y0, y1, r } = BURBUJA;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}
const onOnda = (x, y) => ONDA.some((p, i) => i && segDist(x, y, ONDA[i - 1], p) <= ONDA_W / 2);
const isWhite = (x, y) => !onOnda(x, y) && (inBurbuja(x, y) || inPoly(x, y, COLA));

function inRoundRect(x, y, r) {
  if (r <= 0) return true;
  const cx = Math.min(Math.max(x, r), 1 - r);
  const cy = Math.min(Math.max(y, r), 1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}
const bg = (u, v) => {
  const t = (u + v) / 2;
  return C1.map((c, i) => c + (C2[i] - c) * t);
};

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

function png(size, { radius, scale }) {
  const ss = 3;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const u = (x + (sx + 0.5) / ss) / size;
          const v = (y + (sy + 0.5) / ss) / size;
          if (!inRoundRect(u, v, radius)) continue;
          const bu = (u - 0.5) / scale + 0.5;
          const bv = (v - 0.5) / scale + 0.5;
          const col = isWhite(bu, bv) ? WHITE : bg(u, v);
          r += col[0]; g += col[1]; b += col[2]; a += 255;
        }
      }
      const n = ss * ss;
      const o = y * (size * 4 + 1) + 1 + x * 4;
      const cov = a / 255;
      raw[o] = cov ? Math.round(r / cov) : 0;
      raw[o + 1] = cov ? Math.round(g / cov) : 0;
      raw[o + 2] = cov ? Math.round(b / cov) : 0;
      raw[o + 3] = Math.round(a / n);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const files = {
  'icon-192.png': png(192, { radius: 0.2, scale: 1 }),
  'icon-512.png': png(512, { radius: 0.2, scale: 1 }),
  'icon-maskable-512.png': png(512, { radius: 0, scale: 0.72 }),
  'apple-touch-icon.png': png(180, { radius: 0, scale: 0.9 }),
};
for (const [name, buf] of Object.entries(files)) writeFileSync(new URL(name, outDir), buf);

const S = 512;
const f = (n) => (n * S).toFixed(1);
const pts = (poly) => poly.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const { x0, x1, y0, y1, r } = BURBUJA;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b5bd6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
<rect width="${S}" height="${S}" rx="${0.2 * S}" fill="url(#g)"/>
<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" rx="${f(r)}" fill="#fff"/>
<polygon points="${pts(COLA)}" fill="#fff"/>
<polyline points="${pts(ONDA)}" fill="none" stroke="${ONDA_COLOR}" stroke-width="${f(ONDA_W)}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
writeFileSync(new URL('icon.svg', outDir), svg);
console.log('Iconos generados:', Object.keys(files).join(', '), 'icon.svg');
