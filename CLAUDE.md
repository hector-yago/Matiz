# matiz

- perfil: web-spa (excepción: sin build ni dependencias, JS plano) · estándares: v0.2.0
- Tipo: nuevo · Contexto: personal · Propósito: respuestas por tono para chats, sin IA ni red · Especificación: `docs/requisitos.md`

## Stack
- js-plano (`standards/stacks/js-plano/general.md`) · BD: no aplica (localStorage con esquema versionado).

## Comandos
- tests: `npm test` · e2e: `node tests/e2e/e2e.mjs` · arrancar: `npm start` (puerto 8101)

## Excepciones a los estándares (cada una con motivo)
- `js/vendor/ocr/` (≈9 MB) lleva Tesseract.js copiado en local para que el OCR funcione offline y sin CDN; no entra en el SHELL del service worker, se cachea al usarlo.

## Reglas propias
- Puros (sin DOM): `texto`, `clasificar`, `extraer`, `analisis`, `plantillas`, `motor`, `almacen`, `ocr-lineas`; el DOM vive en `app.js` y `ocr.js`.
- Plantillas: `{nombre} {dia} {actividad}` (y `{palabra} {opcionA} {opcionB}` en `js/data/temas.js`), `[masc|fem]` (otra persona) y `<masc|fem>` (quien escribe). Nada de «o/a» sueltas ni adjetivos propios sin marca (lo comprueba `tests/datos.test.mjs`).
- Repo público: sin datos personales ni capturas reales; el texto de ejemplo es ficticio. Publicar en Pages solo tras confirmarlo el usuario la primera vez.
