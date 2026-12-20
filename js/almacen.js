// Estado persistente (localStorage) con versión de esquema, migraciones y exportar/importar. Puro: el almacenamiento llega por parámetro.
import { TONO_POR_ID } from './data/tonos.js';
import { IDS_CATEGORIA } from './clasificar.js';

export const CLAVE = 'matiz:estado';
export const ESQUEMA = 1;
const MAX_RECIENTES = 90;
const MAX_FAVORITOS = 300;
const MAX_PROPIAS = 300;
const MAX_TEXTO = 400;
const MAX_JERGA = 20;

export function estadoInicial() {
  return {
    esquema: ESQUEMA,
    ajustes: {
      tonos: null, // null = todos
      emojis: true,
      longitud: 'media',
      n: 3,
      yo: 'm',
      jerga: { frecuencia: 'aveces', inicio: [], fin: [] },
    },
    conversacion: { nombre: '', otro: 'n' },
    favoritos: [],
    propias: [],
    recientes: [],
  };
}

const texto = (v, max = MAX_TEXTO) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const listaTextos = (v, max = 60) => (Array.isArray(v) ? v.map((x) => texto(x, max)).filter(Boolean).slice(0, MAX_JERGA) : []);
const una = (v, validos, defecto) => (validos.includes(v) ? v : defecto);

/** Valida y normaliza un estado (de disco o importado); lo que no encaja vuelve a su valor por defecto. */
export function normalizar(bruto) {
  const base = estadoInicial();
  if (!bruto || typeof bruto !== 'object') return base;
  const a = bruto.ajustes ?? {};
  const j = a.jerga ?? {};
  base.ajustes = {
    tonos: Array.isArray(a.tonos) ? a.tonos.filter((id) => TONO_POR_ID[id]) : null,
    emojis: a.emojis !== false,
    longitud: una(a.longitud, ['corta', 'media', 'larga'], 'media'),
    n: una(a.n, [2, 3], 3),
    yo: una(a.yo, ['m', 'f'], 'm'),
    jerga: {
      frecuencia: una(j.frecuencia, ['nunca', 'aveces', 'siempre'], 'aveces'),
      inicio: listaTextos(j.inicio),
      fin: listaTextos(j.fin),
    },
  };
  const c = bruto.conversacion ?? {};
  base.conversacion = { nombre: texto(c.nombre, 40), otro: una(c.otro, ['f', 'm', 'n'], 'n') };
  base.favoritos = (Array.isArray(bruto.favoritos) ? bruto.favoritos : [])
    .map((f) => ({ texto: texto(f?.texto), tono: TONO_POR_ID[f?.tono] ? f.tono : '', fecha: Number.isFinite(f?.fecha) ? f.fecha : 0 }))
    .filter((f) => f.texto)
    .slice(0, MAX_FAVORITOS);
  base.propias = (Array.isArray(bruto.propias) ? bruto.propias : [])
    .map((p, i) => ({
      id: texto(p?.id, 40) || `propia.${i}`,
      tono: TONO_POR_ID[p?.tono] ? p.tono : '',
      categoria: p?.categoria === 'any' || IDS_CATEGORIA.includes(p?.categoria) ? p.categoria : 'any',
      texto: texto(p?.texto),
    }))
    .filter((p) => p.texto && p.tono)
    .slice(0, MAX_PROPIAS);
  base.recientes = (Array.isArray(bruto.recientes) ? bruto.recientes : []).map((r) => texto(r, 60)).filter(Boolean).slice(-MAX_RECIENTES);
  return base;
}

/** Migraciones por versión. Hoy solo existe el esquema 1; las futuras se añaden aquí. */
export function migrar(bruto) {
  return normalizar(bruto);
}

export function cargar(almacen) {
  try {
    const crudo = almacen.getItem(CLAVE);
    return crudo ? migrar(JSON.parse(crudo)) : estadoInicial();
  } catch (e) {
    console.warn('Matiz: no se pudo leer el estado guardado; se usa el inicial.', e);
    return estadoInicial();
  }
}

export function guardar(almacen, estado) {
  almacen.setItem(CLAVE, JSON.stringify(estado));
}

export function exportar(estado) {
  return JSON.stringify({ app: 'matiz', ...estado }, null, 2);
}

/** Lanza un Error con mensaje para el usuario si el fichero no es una copia de Matiz. */
export function importar(json) {
  let bruto;
  try {
    bruto = JSON.parse(json);
  } catch {
    throw new Error('El fichero no es JSON válido.');
  }
  if (!bruto || bruto.app !== 'matiz') throw new Error('Este fichero no es una copia de Matiz.');
  if (Number.isFinite(bruto.esquema) && bruto.esquema > ESQUEMA) throw new Error('La copia es de una versión más nueva de Matiz.');
  return migrar(bruto);
}

export function marcarUsadas(estado, ids) {
  const resto = estado.recientes.filter((id) => !ids.includes(id));
  return { ...estado, recientes: [...resto, ...ids].slice(-MAX_RECIENTES) };
}

export function anadirFavorito(estado, { texto: t, tono }) {
  const limpio = texto(t);
  if (!limpio || estado.favoritos.some((f) => f.texto === limpio)) return estado;
  return { ...estado, favoritos: [{ texto: limpio, tono: TONO_POR_ID[tono] ? tono : '', fecha: Date.now() }, ...estado.favoritos].slice(0, MAX_FAVORITOS) };
}

export function quitarFavorito(estado, textoFav) {
  return { ...estado, favoritos: estado.favoritos.filter((f) => f.texto !== textoFav) };
}

export function anadirPropia(estado, { tono, categoria, texto: t }) {
  const limpio = texto(t);
  if (!limpio || !TONO_POR_ID[tono]) return estado;
  const cat = categoria === 'any' || IDS_CATEGORIA.includes(categoria) ? categoria : 'any';
  const id = `propia.${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
  return { ...estado, propias: [...estado.propias, { id, tono, categoria: cat, texto: limpio }].slice(-MAX_PROPIAS) };
}

export function borrarPropia(estado, id) {
  return { ...estado, propias: estado.propias.filter((p) => p.id !== id) };
}
