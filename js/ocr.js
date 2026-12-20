// OCR en el propio dispositivo con Tesseract.js (copia local en js/vendor/ocr): la imagen no sale del móvil.
import { separarLineas } from './ocr-lineas.js';

const BASE = new URL('./vendor/ocr/', import.meta.url).href;
const MAX_LADO = 1800;
let promesaLibreria = null;
let trabajador = null;

function cargarLibreria() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  promesaLibreria ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `${BASE}tesseract.min.js`;
    s.onload = () => resolve(window.Tesseract);
    s.onerror = () => reject(new Error('No se pudo cargar el lector de texto.'));
    document.head.append(s);
  });
  return promesaLibreria;
}

/** Reduce la imagen, la pasa a grises y la invierte si es de modo oscuro (Tesseract lee mejor texto oscuro sobre claro). */
async function prepararImagen(fichero) {
  const bitmap = await createImageBitmap(fichero);
  const escala = Math.min(1, MAX_LADO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  let suma = 0;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = g;
    suma += g;
  }
  const oscuro = suma / (d.length / 4) < 110;
  if (oscuro) for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 255 - d[i];
  ctx.putImageData(img, 0, 0);
  return canvas;
}

async function obtenerTrabajador(alProgreso) {
  const T = await cargarLibreria();
  if (!trabajador) {
    trabajador = await T.createWorker('spa', 1, {
      workerPath: `${BASE}worker.min.js`,
      corePath: BASE.replace(/\/$/, ''),
      langPath: BASE.replace(/\/$/, ''),
      gzip: true,
      workerBlobURL: false,
      logger: (m) => alProgreso?.(m),
    });
  }
  return trabajador;
}

/** Lee el texto de una captura. Devuelve { recibido, todo }. */
export async function leerCaptura(fichero, alProgreso) {
  const canvas = await prepararImagen(fichero);
  const w = await obtenerTrabajador(alProgreso);
  const { data } = await w.recognize(canvas);
  const lineas = data.lines ?? (data.blocks ?? []).flatMap((b) => (b.paragraphs ?? []).flatMap((p) => p.lines ?? []));
  const r = separarLineas(lineas, canvas.width);
  if (!r.todo && data.text) return { recibido: '', todo: data.text.trim() };
  return r;
}

export async function liberarOcr() {
  if (trabajador) {
    await trabajador.terminate();
    trabajador = null;
  }
}
