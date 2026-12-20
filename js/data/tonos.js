// Catálogo de tonos: junta los grupos y deja cada plantilla con un id estable «tono.categoria.n».
import ligar from './ligar.js';
import citas from './citas.js';
import pareja from './pareja.js';
import amistad from './amistad.js';
import delicadas from './delicadas.js';

export const GRUPOS = [
  { id: 'ligar', nombre: 'Ligar', desc: 'Coquetear y despertar interés' },
  { id: 'citas', nombre: 'Citas', desc: 'Pasar del chat a quedar' },
  { id: 'pareja', nombre: 'Pareja', desc: 'Cariño, romanticismo y reconciliación' },
  { id: 'amistad', nombre: 'Amistad', desc: 'Colegueo, apoyo y bromas' },
  { id: 'delicadas', nombre: 'Delicadas', desc: 'Rechazar, poner límites o cerrar con respeto' },
];

export const TONOS = [...ligar, ...citas, ...pareja, ...amistad, ...delicadas].map((tono) => ({
  ...tono,
  t: Object.fromEntries(
    Object.entries(tono.t).map(([categoria, textos]) => [
      categoria,
      textos.map((texto, i) => ({ id: `${tono.id}.${categoria}.${i}`, texto })),
    ]),
  ),
}));

export const TONO_POR_ID = Object.fromEntries(TONOS.map((t) => [t.id, t]));
