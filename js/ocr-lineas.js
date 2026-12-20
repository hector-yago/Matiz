// Separa las líneas reconocidas de una captura de chat en «recibidas» (burbujas a la izquierda) y «mías». Puro.

/**
 * @param {{ text: string, bbox: { x0: number, x1: number } }[]} lineas
 * @param {number} ancho ancho de la imagen en píxeles
 */
export function separarLineas(lineas, ancho) {
  const recibidas = [];
  const todas = [];
  for (const l of lineas ?? []) {
    const t = String(l.text ?? '').trim();
    if (!t || !l.bbox) continue;
    todas.push(t);
    // Una burbuja mía empieza bastante a la derecha del margen izquierdo.
    if (l.bbox.x0 <= ancho * 0.25) recibidas.push(t);
  }
  return { recibido: recibidas.join('\n'), todo: todas.join('\n') };
}
