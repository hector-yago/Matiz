// Interfaz de Matiz. La lógica vive en módulos puros (clasificar, extraer, plantillas, motor, almacen); aquí solo hay DOM.
import { GRUPOS, TONOS, TONO_POR_ID } from './data/tonos.js';
import { CATEGORIAS } from './clasificar.js';
import { analizar, describir } from './analisis.js';
import { generar, respuestasDeTono } from './motor.js';
import * as almacen from './almacen.js';
import { icono } from './iconos.js';
import { VERSION } from './version.js';

let estado = almacen.cargar(localStorage);
const vista = {
  pestana: 'inicio',
  texto: '',
  categoriaManual: null, // null = detectar
  resultado: null, // { categoria, ctx, tonos: [{ tono, grupo, respuestas }] }
  abiertos: new Set(['ligar']),
  mensaje: { texto: '', error: false },
  persistente: null,
  copiadas: new Set(),
  ocr: null, // { recibido, todo, usando } tras leer una captura
};

const raiz = document.getElementById('app');

// ---------- utilidades de DOM ----------
function h(tag, props = {}, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...hijos.flat().filter((x) => x != null && x !== false));
  return el;
}

function boton(texto, props = {}, nombreIcono) {
  return h('button', { type: 'button', ...props }, nombreIcono ? icono(nombreIcono) : null, texto ? h('span', {}, texto) : null);
}

function guardar() {
  try {
    almacen.guardar(localStorage, estado);
  } catch (e) {
    console.warn('Matiz: no se pudo guardar.', e);
    avisar('No se pudo guardar: el almacenamiento del móvil está lleno o bloqueado.', true);
  }
}

let temporizadorAviso = 0;
function avisar(texto, error = false) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, texto);
  if (error) t.style.background = 'var(--danger)';
  document.body.append(t);
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => t.remove(), 2200);
}

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const ta = h('textarea', { style: 'position:fixed;opacity:0' });
    ta.value = texto;
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      console.warn('Matiz: copiar falló.', e);
    }
    ta.remove();
    return ok;
  }
}

// ---------- lógica de pantalla ----------
function contexto(a) {
  return { nombre: estado.conversacion.nombre, otro: estado.conversacion.otro, yo: estado.ajustes.yo, dia: a.dia, actividad: a.actividad, temas: a.temas };
}

function generarTodo() {
  if (!vista.texto.trim()) {
    vista.mensaje = { texto: 'Pega el mensaje o sube una captura primero.', error: true };
    pintar();
    return;
  }
  const analisis = analizar(vista.texto);
  const categoria = vista.categoriaManual ?? analisis.categoria;
  const ctx = contexto(analisis);
  const tonos = generar({
    categoria,
    ctx,
    ajustes: estado.ajustes,
    propias: estado.propias,
    recientes: new Set(estado.recientes),
    n: estado.ajustes.n,
  });
  estado = almacen.marcarUsadas(estado, tonos.flatMap((t) => t.respuestas.map((r) => r.id)));
  guardar();
  vista.resultado = { categoria, ctx, tonos, resumen: describir(analisis, vista.categoriaManual) };
  vista.copiadas.clear();
  vista.mensaje = { texto: '', error: false };
  pintar();
  document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function otrasDeTono(idTono) {
  const r = vista.resultado;
  const bloque = r.tonos.find((t) => t.tono === idTono);
  const excluir = new Set(bloque?.respuestas.map((x) => x.id));
  const nuevas = respuestasDeTono(TONO_POR_ID[idTono], r.categoria, r.ctx, {
    n: estado.ajustes.n,
    ajustes: estado.ajustes,
    propias: estado.propias,
    recientes: new Set(estado.recientes),
    excluir,
  });
  if (bloque) bloque.respuestas = nuevas;
  estado = almacen.marcarUsadas(estado, nuevas.map((x) => x.id));
  guardar();
  pintarResultados();
}

async function leerFoto(fichero) {
  if (!fichero) return;
  vista.mensaje = { texto: 'Leyendo la captura… la primera vez tarda unos segundos.', error: false };
  pintarEstado();
  try {
    const { leerCaptura } = await import('./ocr.js');
    const r = await leerCaptura(fichero, (m) => {
      if (m.status === 'recognizing text') {
        vista.mensaje = { texto: `Leyendo la captura… ${Math.round((m.progress ?? 0) * 100)} %`, error: false };
        pintarEstado();
      }
    });
    const elegido = r.recibido || r.todo;
    if (!elegido.trim()) throw new Error('No he encontrado texto en la imagen.');
    vista.texto = elegido;
    vista.categoriaManual = null;
    vista.ocr = r.recibido && r.todo !== r.recibido ? { recibido: r.recibido, todo: r.todo, usando: 'recibido' } : null;
    vista.mensaje = {
      texto: r.recibido ? 'He cogido solo los mensajes recibidos (los de la izquierda). Revisa el texto.' : 'Texto leído. Revísalo antes de seguir.',
      error: false,
    };
    pintar();
    generarTodo();
  } catch (e) {
    console.warn('Matiz: OCR falló.', e);
    vista.mensaje = { texto: `No he podido leer la captura: ${e.message}`, error: true };
    pintar();
  }
}

// ---------- pintado ----------
function pintar() {
  const cuerpo = vista.pestana === 'favoritos' ? pantallaFavoritos() : vista.pestana === 'ajustes' ? pantallaAjustes() : pantallaInicio();
  raiz.replaceChildren(cuerpo, barra());
}

function barra() {
  const tab = (id, nombre, ico) =>
    boton(nombre, { 'aria-current': vista.pestana === id ? 'page' : false, onclick: () => cambiarPestana(id) }, ico);
  return h('nav', { class: 'tabs', 'aria-label': 'Secciones' }, tab('inicio', 'Respuestas', 'home'), tab('favoritos', 'Favoritos', 'star'), tab('ajustes', 'Ajustes', 'sliders'));
}

function cambiarPestana(id) {
  vista.pestana = id;
  pintar();
  window.scrollTo(0, 0);
}

function pintarEstado() {
  const el = document.getElementById('estado');
  if (!el) return;
  el.textContent = vista.mensaje.texto;
  el.className = `estado${vista.mensaje.error ? ' error' : ''}`;
}

function chipsGenero() {
  const opciones = [['f', 'Ella'], ['m', 'Él'], ['n', 'Neutro']];
  return h(
    'div',
    { class: 'chips', role: 'group', 'aria-label': 'Con quién hablas' },
    opciones.map(([v, t]) =>
      boton(t, {
        'aria-pressed': String(estado.conversacion.otro === v),
        onclick: () => {
          estado = { ...estado, conversacion: { ...estado.conversacion, otro: v } };
          guardar();
          pintar();
        },
      }),
    ),
  );
}

function pantallaInicio() {
  const resumen = h('div', { class: 'aviso resumen', id: 'detectado' });
  const pintarResumen = () => {
    if (!vista.texto.trim()) {
      resumen.replaceChildren(h('p', {}, 'Aquí verás qué entiendo del mensaje: a qué respondo, el tipo y los temas.'));
      return;
    }
    const a = analizar(vista.texto);
    const bloque = a.bloque.length > 160 ? `…${a.bloque.slice(-160)}` : a.bloque;
    resumen.replaceChildren(
      h('p', {}, h('b', {}, 'Respondo a: '), `«${bloque.replace(/\n/g, ' / ')}»`),
      h('p', {}, describir(a, vista.categoriaManual).join(' · ')),
    );
  };
  pintarResumen();
  const area = h('textarea', {
    id: 'mensaje',
    rows: '5',
    placeholder: 'Pega aquí el mensaje que te han mandado…',
    value: vista.texto,
    oninput: (e) => {
      vista.texto = e.target.value;
      vista.ocr = null;
      pintarResumen();
    },
  });
  const archivo = h('input', {
    type: 'file',
    accept: 'image/*',
    hidden: true,
    onchange: (e) => {
      leerFoto(e.target.files?.[0]);
      e.target.value = '';
    },
  });
  const selector = h(
    'select',
    {
      id: 'categoria',
      onchange: (e) => {
        vista.categoriaManual = e.target.value || null;
        pintarResumen();
      },
    },
    h('option', { value: '', selected: vista.categoriaManual === null }, 'Detectar automáticamente'),
    CATEGORIAS.map((c) => h('option', { value: c.id, selected: vista.categoriaManual === c.id }, c.nombre)),
  );
  return h(
    'main',
    {},
    h('h1', {}, 'Matiz'),
    h('p', { class: 'sub' }, 'Pega un mensaje o una captura y elige entre respuestas de cada tono. Todo se queda en tu móvil.'),
    h(
      'section',
      { class: 'tarjeta' },
      h('label', { class: 'campo', for: 'nombre' }, 'Cómo se llama (opcional)'),
      h('input', {
        type: 'text',
        id: 'nombre',
        maxlength: '40',
        autocomplete: 'off',
        value: estado.conversacion.nombre,
        onchange: (e) => {
          estado = { ...estado, conversacion: { ...estado.conversacion, nombre: e.target.value.trim() } };
          guardar();
        },
      }),
      h('p', { class: 'campo sub', style: 'margin:10px 0 4px' }, 'Con quién hablas'),
      chipsGenero(),
    ),
    h(
      'section',
      { class: 'tarjeta' },
      h('label', { class: 'campo', for: 'mensaje' }, 'Mensaje recibido'),
      area,
      vista.ocr ? botonOcr() : null,
      resumen,
      h(
        'div',
        { class: 'fila' },
        boton('Captura', { onclick: () => archivo.click() }, 'camera'),
        boton('Pegar', { onclick: pegar }, 'clipboard'),
        boton('Limpiar', {
          onclick: () => {
            vista.texto = '';
            vista.resultado = null;
            vista.categoriaManual = null;
            vista.ocr = null;
            vista.mensaje = { texto: '', error: false };
            pintar();
          },
        }, 'eraser'),
        archivo,
      ),
      h('label', { class: 'campo', for: 'categoria' }, 'Tipo de mensaje'),
      selector,
      h('p', { id: 'estado', class: `estado${vista.mensaje.error ? ' error' : ''}`, style: 'margin-top:8px' }, vista.mensaje.texto),
      boton('Ver respuestas', { class: 'primario', style: 'width:100%', onclick: generarTodo }, 'refresh'),
    ),
    h('div', { id: 'resultados' }, ...contenidoResultados()),
  );
}

function botonOcr() {
  const solo = vista.ocr.usando === 'recibido';
  return boton(solo ? 'Usar todo el texto leído' : 'Usar solo los recibidos', {
    style: 'margin-top:8px',
    onclick: () => {
      vista.ocr.usando = solo ? 'todo' : 'recibido';
      vista.texto = vista.ocr[vista.ocr.usando];
      pintar();
    },
  });
}

async function pegar() {
  try {
    const t = await navigator.clipboard.readText();
    if (!t.trim()) {
      avisar('El portapapeles está vacío.', true);
      return;
    }
    vista.texto = t;
    vista.categoriaManual = null;
    vista.ocr = null;
    pintar();
    generarTodo();
  } catch {
    avisar('Safari no me deja leer el portapapeles. Pega con pulsación larga en el cuadro.', true);
  }
}

function contenidoResultados() {
  const r = vista.resultado;
  if (!r) return [];
  const nombreCat = CATEGORIAS.find((c) => c.id === r.categoria)?.nombre ?? '';
  const nodos = [h('h2', {}, `Respuestas · ${nombreCat}`)];
  if (r.resumen?.length > 1) nodos.push(h('p', { class: 'sub' }, r.resumen.slice(1).join(' · ')));
  if (['pregunta', 'otro', 'haciendo'].includes(r.categoria) && !r.ctx.temas?.length) {
    nodos.push(h('p', { class: 'aviso' }, 'No he reconocido ningún tema en el mensaje, así que son respuestas comodín. Cámbialas o completa a tu manera antes de enviar.'));
  }
  if (!r.tonos.length) {
    nodos.push(h('p', { class: 'aviso' }, 'No hay respuestas para este tipo con los tonos activos o el género elegido. Prueba con «Neutro» o activa más tonos en Ajustes.'));
  }
  for (const g of GRUPOS) {
    const delGrupo = r.tonos.filter((t) => t.grupo === g.id);
    if (!delGrupo.length) continue;
    const det = h(
      'details',
      {
        class: 'grupo',
        open: vista.abiertos.has(g.id),
        ontoggle: (e) => (e.target.open ? vista.abiertos.add(g.id) : vista.abiertos.delete(g.id)),
      },
      h('summary', {}, g.nombre, h('small', {}, g.desc)),
      delGrupo.map(bloqueTono),
    );
    nodos.push(det);
  }
  return nodos;
}

function bloqueTono(t) {
  const tono = TONO_POR_ID[t.tono];
  return h(
    'section',
    { class: 'tono', 'data-tono': t.tono },
    h(
      'div',
      { class: 'tono-cab' },
      h('div', {}, h('h3', {}, tono.nombre), h('p', { class: 'sub' }, tono.desc)),
      boton('Otras', { class: 'icono', 'aria-label': `Otras respuestas de ${tono.nombre}`, onclick: () => otrasDeTono(t.tono) }, 'refresh'),
    ),
    t.respuestas.map((r) => tarjetaRespuesta(r, t.tono)),
  );
}

function tarjetaRespuesta(r, idTono) {
  const esFav = estado.favoritos.some((f) => f.texto === r.texto);
  return h(
    'article',
    { class: `respuesta${vista.copiadas.has(r.texto) ? ' copiada' : ''}` },
    r.tema ? h('p', { class: 'etiqueta' }, 'Sobre lo que dice') : null,
    h('p', {}, r.texto),
    h(
      'div',
      { class: 'acciones' },
      boton('', {
        class: 'icono',
        'aria-label': esFav ? 'Quitar de favoritos' : 'Guardar en favoritos',
        'aria-pressed': String(esFav),
        onclick: () => {
          estado = esFav ? almacen.quitarFavorito(estado, r.texto) : almacen.anadirFavorito(estado, { texto: r.texto, tono: idTono });
          guardar();
          pintarResultados();
        },
      }, 'star'),
      boton('Copiar', {
        class: 'primario',
        onclick: async () => {
          const ok = await copiar(r.texto);
          if (ok) vista.copiadas.add(r.texto);
          avisar(ok ? 'Copiado' : 'No se pudo copiar', !ok);
          pintarResultados();
        },
      }, 'copy'),
    ),
  );
}

function pintarResultados() {
  const cont = document.getElementById('resultados');
  if (cont) cont.replaceChildren(...contenidoResultados());
}

function pantallaFavoritos() {
  return h(
    'main',
    {},
    h('h1', {}, 'Favoritos'),
    estado.favoritos.length ? null : h('p', { class: 'sub' }, 'Aún no has guardado ninguna. Toca la estrella de una respuesta.'),
    h(
      'ul',
      { class: 'lista' },
      estado.favoritos.map((f) =>
        h(
          'li',
          {},
          h('div', {}, h('p', {}, f.texto), f.tono ? h('p', { class: 'sub' }, TONO_POR_ID[f.tono].nombre) : null),
          h(
            'div',
            { class: 'fila' },
            boton('', { class: 'icono', 'aria-label': 'Copiar', onclick: async () => avisar((await copiar(f.texto)) ? 'Copiado' : 'No se pudo copiar') }, 'copy'),
            boton('', {
              class: 'icono peligro',
              'aria-label': 'Quitar de favoritos',
              onclick: () => {
                estado = almacen.quitarFavorito(estado, f.texto);
                guardar();
                pintar();
              },
            }, 'trash'),
          ),
        ),
      ),
    ),
  );
}

function cambiarAjustes(parcial) {
  estado = { ...estado, ajustes: { ...estado.ajustes, ...parcial } };
  guardar();
}

function selectorAjuste(etiqueta, id, opciones, valor, alCambiar) {
  return [
    h('label', { class: 'campo', for: id }, etiqueta),
    h('select', { id, onchange: (e) => alCambiar(e.target.value) }, opciones.map(([v, t]) => h('option', { value: v, selected: String(valor) === String(v) }, t))),
  ];
}

function lineas(texto) {
  return texto.split('\n').map((l) => l.trim()).filter(Boolean);
}

function pantallaAjustes() {
  const activos = new Set(estado.ajustes.tonos ?? TONOS.map((t) => t.id));
  const alternarTono = (id, marcado) => {
    if (marcado) activos.add(id);
    else activos.delete(id);
    cambiarAjustes({ tonos: activos.size === TONOS.length ? null : [...activos] });
  };
  const jerga = estado.ajustes.jerga;
  const guardarJerga = (parcial) => {
    cambiarAjustes({ jerga: { ...estado.ajustes.jerga, ...parcial } });
  };
  const tonoSel = h('select', { id: 'p-tono' }, GRUPOS.map((g) => h('optgroup', { label: g.nombre }, TONOS.filter((t) => t.grupo === g.id).map((t) => h('option', { value: t.id }, t.nombre)))));
  const catSel = h('select', { id: 'p-cat' }, h('option', { value: 'any' }, 'Cualquier mensaje'), CATEGORIAS.map((c) => h('option', { value: c.id }, c.nombre)));
  const textoPropia = h('input', { type: 'text', id: 'p-texto', maxlength: '400', placeholder: 'Mi respuesta. Admite {nombre}, {dia} y {actividad}', autocomplete: 'off' });

  return h(
    'main',
    {},
    h('h1', {}, 'Ajustes'),
    h(
      'section',
      { class: 'tarjeta' },
      h('h2', { style: 'margin-top:0' }, 'Respuestas'),
      selectorAjuste('Yo escribo en…', 'a-yo', [['m', 'Masculino'], ['f', 'Femenino']], estado.ajustes.yo, (v) => cambiarAjustes({ yo: v })),
      selectorAjuste('Respuestas por tono', 'a-n', [[2, '2'], [3, '3']], estado.ajustes.n, (v) => cambiarAjustes({ n: Number(v) })),
      selectorAjuste('Longitud preferida', 'a-long', [['corta', 'Corta'], ['media', 'Sin preferencia'], ['larga', 'Larga']], estado.ajustes.longitud, (v) => cambiarAjustes({ longitud: v })),
      selectorAjuste('Emojis', 'a-emoji', [['si', 'Con emojis'], ['no', 'Sin emojis']], estado.ajustes.emojis ? 'si' : 'no', (v) => cambiarAjustes({ emojis: v === 'si' })),
    ),
    h(
      'section',
      { class: 'tarjeta' },
      h('h2', { style: 'margin-top:0' }, 'Mi jerga'),
      h('p', { class: 'sub' }, 'Tus expresiones de siempre. Matiz las coloca al empezar o terminar algunas respuestas. Una por línea.'),
      selectorAjuste('Con qué frecuencia', 'j-frec', [['nunca', 'Nunca'], ['aveces', 'A veces'], ['siempre', 'Siempre']], jerga.frecuencia, (v) => guardarJerga({ frecuencia: v })),
      h('label', { class: 'campo', for: 'j-ini' }, 'Para empezar (ej.: «Ey», «Mira»)'),
      h('textarea', { id: 'j-ini', rows: '3', value: jerga.inicio.join('\n'), onchange: (e) => guardarJerga({ inicio: lineas(e.target.value) }) }),
      h('label', { class: 'campo', for: 'j-fin' }, 'Para terminar (ej.: «jajaja», «😏»)'),
      h('textarea', { id: 'j-fin', rows: '3', value: jerga.fin.join('\n'), onchange: (e) => guardarJerga({ fin: lineas(e.target.value) }) }),
    ),
    h(
      'section',
      { class: 'tarjeta tonos-ajustes' },
      h('h2', { style: 'margin-top:0' }, 'Tonos activos'),
      GRUPOS.map((g) => [
        h('h3', { style: 'margin-top:10px' }, g.nombre),
        TONOS.filter((t) => t.grupo === g.id).map((t) =>
          h('label', {}, h('input', { type: 'checkbox', checked: activos.has(t.id), onchange: (e) => alternarTono(t.id, e.target.checked) }), t.nombre),
        ),
      ]),
    ),
    h(
      'section',
      { class: 'tarjeta' },
      h('h2', { style: 'margin-top:0' }, 'Mis plantillas'),
      h('p', { class: 'sub' }, 'Frases tuyas que entran en el reparto con prioridad. Puedes usar [guapo|guapa] para el género de la otra persona.'),
      h('label', { class: 'campo', for: 'p-tono' }, 'Tono'),
      tonoSel,
      h('label', { class: 'campo', for: 'p-cat' }, 'Para…'),
      catSel,
      h('label', { class: 'campo', for: 'p-texto' }, 'Texto'),
      textoPropia,
      h('div', { class: 'fila', style: 'margin-top:8px' }, boton('Añadir', {
        class: 'primario',
        onclick: () => {
          if (!textoPropia.value.trim()) return avisar('Escribe el texto primero.', true);
          estado = almacen.anadirPropia(estado, { tono: tonoSel.value, categoria: catSel.value, texto: textoPropia.value });
          guardar();
          pintar();
          avisar('Plantilla añadida');
        },
      }, 'plus')),
      h(
        'ul',
        { class: 'lista' },
        estado.propias.map((p) =>
          h(
            'li',
            {},
            h('div', {}, h('p', {}, p.texto), h('p', { class: 'sub' }, `${TONO_POR_ID[p.tono].nombre} · ${p.categoria === 'any' ? 'cualquiera' : CATEGORIAS.find((c) => c.id === p.categoria)?.nombre}`)),
            boton('', {
              class: 'icono peligro',
              'aria-label': 'Borrar plantilla',
              onclick: () => {
                estado = almacen.borrarPropia(estado, p.id);
                guardar();
                pintar();
              },
            }, 'trash'),
          ),
        ),
      ),
    ),
    h(
      'section',
      { class: 'tarjeta' },
      h('h2', { style: 'margin-top:0' }, 'Mis datos'),
      h('p', { class: 'sub' }, `Todo vive solo en este dispositivo. Almacenamiento persistente: ${vista.persistente === null ? 'sin comprobar' : vista.persistente ? 'sí' : 'no (instala la app en la pantalla de inicio)'}.`),
      h(
        'div',
        { class: 'fila' },
        boton('Exportar copia', { onclick: exportarCopia }, 'download'),
        boton('Importar copia', { onclick: () => document.getElementById('importar').click() }, 'upload'),
        h('input', {
          type: 'file',
          id: 'importar',
          accept: 'application/json,.json',
          hidden: true,
          onchange: importarCopia,
        }),
      ),
      h('div', { class: 'fila', style: 'margin-top:8px' }, boton('Borrar todo', {
        class: 'peligro',
        onclick: () => {
          if (!confirm('¿Borrar ajustes, favoritos y plantillas propias de este móvil?')) return;
          localStorage.removeItem(almacen.CLAVE);
          estado = almacen.estadoInicial();
          vista.resultado = null;
          vista.texto = '';
          pintar();
          avisar('Todo borrado');
        },
      }, 'trash')),
    ),
    h('p', { class: 'sub', style: 'text-align:center' }, `Matiz ${VERSION}`),
  );
}

function exportarCopia() {
  const blob = new Blob([almacen.exportar(estado)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: `matiz-copia-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function importarCopia(e) {
  const fichero = e.target.files?.[0];
  e.target.value = '';
  if (!fichero) return;
  try {
    estado = almacen.importar(await fichero.text());
    guardar();
    pintar();
    avisar('Copia importada');
  } catch (err) {
    avisar(err.message, true);
  }
}

// ---------- arranque ----------
pintar();

if (navigator.storage?.persist) {
  navigator.storage.persist().then((ok) => {
    vista.persistente = ok;
    if (vista.pestana === 'ajustes') pintar();
  }).catch((e) => console.warn('Matiz: persist falló.', e));
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Matiz: no se pudo registrar el service worker.', e));
}
