// Saca del mensaje recibido los datos que rellenan huecos de las plantillas: día y actividad. Puro.
import { normalizar } from './texto.js';

const DIAS = [
  [/\bpasado manana\b/, 'pasado mañana'],
  [/\besta noche\b|\bhoy por la noche\b/, 'esta noche'],
  [/\bhoy\b|\besta tarde\b/, 'hoy'],
  [/\bmanana\b/, 'mañana'],
  [/\b(el )?(finde|fin de semana)\b/, 'el finde'],
  [/\b(este |el )?lunes\b/, 'el lunes'],
  [/\b(este |el )?martes\b/, 'el martes'],
  [/\b(este |el )?miercoles\b/, 'el miércoles'],
  [/\b(este |el )?jueves\b/, 'el jueves'],
  [/\b(este |el )?viernes\b/, 'el viernes'],
  [/\b(este |el )?sabado\b/, 'el sábado'],
  [/\b(este |el )?domingo\b/, 'el domingo'],
  [/\besta semana\b/, 'esta semana'],
];

// Frases que encajan tras «a» o «para»: «a cenar», «para un café».
const ACTIVIDADES = [
  [/\bdesayun/, 'desayunar'],
  [/\bcen(ar|amos|a)\b|\bcena\b/, 'cenar'],
  [/\bcomer\b|\bcomemos\b|\balmorzar\b|\bcomida\b/, 'comer'],
  [/\bcafe\b/, 'un café'],
  [/\bcanas\b|\bcerveza|\bbirra/, 'unas cañas'],
  [/\bcopa/, 'una copa'],
  [/\btomar algo\b|\btomamos algo\b/, 'tomar algo'],
  [/\bpeli\b|\bcine\b|\bpelicula\b/, 'una peli'],
  [/\bpasear\b|\bpaseo\b|\bandar\b/, 'dar un paseo'],
  [/\bplaya\b/, 'la playa'],
  [/\bhelado/, 'un helado'],
  [/\bbailar\b|\bdiscoteca\b|\bbaile\b/, 'bailar'],
  [/\bconcierto\b/, 'un concierto'],
  [/\bcorrer\b|\bgimnasio\b|\bgym\b/, 'hacer deporte'],
];

/** Devuelve { dia, actividad }, con `null` cuando no se detecta. */
export function extraer(texto) {
  const norm = normalizar(texto);
  const dia = DIAS.find(([re]) => re.test(norm))?.[1] ?? null;
  const actividad = ACTIVIDADES.find(([re]) => re.test(norm))?.[1] ?? null;
  return { dia, actividad };
}
