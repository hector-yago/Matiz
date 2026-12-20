// Clasificador por reglas: decide de qué tipo es el último mensaje recibido. Puro, sin DOM.
import { normalizar } from './texto.js';

export const CATEGORIAS = [
  { id: 'saludo', nombre: 'Saludo', ejemplo: 'Hola, ¿qué tal?' },
  { id: 'haciendo', nombre: '¿Qué haces?', ejemplo: '¿Qué haces hoy?' },
  { id: 'cumplido', nombre: 'Cumplido', ejemplo: 'Me caes genial' },
  { id: 'plan', nombre: 'Plan o cita', ejemplo: '¿Te apetece que quedemos?' },
  { id: 'risa', nombre: 'Risa', ejemplo: 'Jajaja' },
  { id: 'seco', nombre: 'Respuesta seca', ejemplo: 'Vale' },
  { id: 'silencio', nombre: 'Vuelve tras un silencio', ejemplo: 'Perdona, estaba liado' },
  { id: 'noche', nombre: 'Buenas noches', ejemplo: 'Me voy a dormir' },
  { id: 'afecto', nombre: 'Cariño', ejemplo: 'Te echo de menos' },
  { id: 'foto', nombre: 'Foto o audio', ejemplo: 'Mira esta foto' },
  { id: 'animo', nombre: 'Mal día', ejemplo: 'Estoy agotado' },
  { id: 'pregunta', nombre: 'Pregunta', ejemplo: '¿Tú qué opinas?' },
  { id: 'otro', nombre: 'Otro', ejemplo: 'Cualquier otra cosa' },
];

export const IDS_CATEGORIA = CATEGORIAS.map((c) => c.id);

// Cada regla se aplica al texto normalizado (sin acentos ni mayúsculas).
const REGLAS = [
  ['noche', 6, /\bbuenas noches\b|\bme voy a (dormir|la cama|descansar)\b|\bhasta manana\b|\bdulces suenos\b|\bque descanses\b|\bya me acuesto\b|\ba dormir\b/],
  ['saludo', 4, /^(hola+|holi+|ey+|hey+|buenas|buenos dias|buen dia|buenas tardes|wenas|que tal|como estas|como andas)\b/],
  ['saludo', 3, /\b(que tal estas|como estas|como te va|como va todo|como llevas|que tal el dia|que tal tu dia|que tal todo|como ha ido)\b/],
  ['haciendo', 5, /\bque (haces|hacias|has hecho|vas a hacer|estas haciendo|andas haciendo|tramas|cuentas|tienes hoy|planes tienes)\b|\bque tal el (finde|fin de semana)\b|\bque haces\b|\bplanes para\b|\balgun plan\b/],
  ['cumplido', 5, /\bme gustas\b|\bme encantas\b|\bme caes (genial|muy bien|de lujo)\b|\b(que|eres|estas|te ves|vas) (muy |super |tan )?(guap|precios|mon[oa]\b|lind|atractiv)|\bguapisim|\bme pareces\b|\beres (muy |super |tan |un |una )?(lind|encantador|simpatic|divertid|especial|increible|genial|atractiv|maj[oa])/],
  ['plan', 6, /\b(quedamos|quedar|quedada|te apetece|te vienes|te apuntas|nos vemos|vernos|cenamos|comemos|tomamos|tomar (algo|un cafe|una copa|unas)|echamos|salimos|salir|un cafe|una copa|unas canas|vamos a (ver|tomar|cenar|comer|salir)|estas libre|libre (el|este|manana|hoy|esta)|tienes tiempo|te invito)\b/],
  ['silencio', 6, /\b(perdona|perdon|disculpa|siento) (por )?(la tardanza|el retraso|no haber|tardar|el silencio|desaparecer|no contestar|no responder|la tardanza)|\bestaba (liad[oa]|ocupad[oa]|trabajando|sin movil|sin bateria)|\bse me paso (contestar|responder)|\bsigues (ahi|despiert[oa])|\bmenuda desaparicion|\bcuanto tiempo\b|\bte has perdido\b|\bdesaparecid[oa]\b|\bhace (mucho|siglos|tiempo) que no\b|\bno te (he )?escrito\b|\bme habia olvidado\b/],
  ['afecto', 6, /\bte (echo de menos|extrano|quiero|adoro|amo|necesito)\b|\bpienso en ti\b|\bme acorde de ti\b|\bte he echado de menos\b|\bmi (vida|amor|cielo|cari)\b/],
  ['foto', 5, /\b(foto|selfie|imagen|captura|video|audio|gif|sticker|archivo adjunto)\b|image omitted|\bmira (esto|esta|este)\b|\bte mando\b|\bte paso\b/],
  ['animo', 6, /\b(estoy|ando|me siento|llevo un dia) (muy |super |un poco |bastante |fatal de )?(cansad|agobiad|fatal|mal\b|triste|estresad|desbordad|harto|harta|bajon|agotad|hecho polvo|de bajon|rot[oa])|\bmal dia\b|\bdia (horrible|dificil|duro|largo|de mierda|pesado)\b|\bno puedo mas\b|\bme duele\b|\bestoy enferm|\btengo (fiebre|gripe|resaca|ansiedad|mucho (trabajo|estres)|un dia)/],
];

const SECO = /^(vale|ok|okey|okay|k|kk|ya|si+|aja|mm+|hm+|bien|bueno|claro|ah|aha|oki|de acuerdo|perfecto|guay|genial|ni idea|supongo|puede|quiza|quizas|lo que sea|como quieras|da igual|igual|nada|nose|no se)$/;
const RISA = /^(?:[ja]*j+a+[ja]*|j+e+j+[je]*|a?ja(?:ja)+|(?:js)+j?|x+d+|haha+h*|lol|jiji+|jajaj+|ajaj+)$/;

/** Quita de una captura lo que no es mensaje: horas, ticks, fechas sueltas. */
export function limpiar(texto) {
  const lineas = String(texto ?? '')
    .split(/\r?\n/)
    .map((l) => l.replace(/[✓✔]+/g, '').trim())
    .filter((l) => l && !/^\d{1,2}[:.]\d{2}(\s?[ap]\.?m\.?)?$/i.test(l))
    .filter((l) => !/^(hoy|ayer|escribiendo\.{0,3}|en l[ií]nea|online|visto)$/i.test(l));
  return lineas;
}

/** Se queda con el último bloque de mensajes (las últimas líneas) para clasificarlo. */
export function ultimoBloque(texto) {
  const lineas = limpiar(texto);
  return lineas.slice(-3).join('\n');
}

/** Devuelve { categoria, puntuaciones }; `categoria` es 'otro' si nada encaja. */
export function clasificar(texto) {
  const bloque = ultimoBloque(texto);
  const puntuaciones = Object.fromEntries(IDS_CATEGORIA.map((id) => [id, 0]));
  const norm = normalizar(bloque);
  if (!norm) return { categoria: 'otro', puntuaciones };

  const soloLetras = norm.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const sinRisa = soloLetras.split(' ').filter((p) => !RISA.test(p)).join(' ');
  const tieneEmojiRisa = /[😂🤣😆😹]/u.test(bloque);

  if (SECO.test(soloLetras)) puntuaciones.seco += 8;
  if (soloLetras && (!sinRisa || (sinRisa.length < 8 && tieneEmojiRisa))) puntuaciones.risa += 8;
  if (!soloLetras && tieneEmojiRisa) puntuaciones.risa += 8;

  for (const [categoria, peso, regla] of REGLAS) {
    if (regla.test(norm)) puntuaciones[categoria] += peso;
  }
  if (/[?¿]/.test(bloque)) puntuaciones.pregunta += 3;

  let mejor = 'otro';
  let max = 0;
  for (const id of IDS_CATEGORIA) {
    if (puntuaciones[id] > max) {
      max = puntuaciones[id];
      mejor = id;
    }
  }
  return { categoria: mejor, puntuaciones };
}
