# Matiz

PWA personal que propone respuestas para mensajes de chat según el tono elegido. Funciona sin IA, sin cuentas y sin red: las respuestas salen de plantillas y reglas, y los datos viven solo en tu dispositivo.

## Requisitos
- Node 22 o superior (solo para tests y servidor local) · Edge o Chrome para el e2e.

## Instalación y uso
En el iPhone: abre la dirección de GitHub Pages en Safari → Compartir → Añadir a pantalla de inicio. Tras la primera visita funciona sin conexión; el lector de capturas se guarda para uso sin conexión la primera vez que lo usas.

En el PC:
```
npm start          # http://localhost:8101/
npm run lan        # opcional: node serve.mjs 8101 --lan para probar desde el móvil
```

## Comandos
| Acción | Comando |
|---|---|
| Tests unitarios | `npm test` |
| E2E (navegador sin cabeza, incluye OCR y modo sin conexión) | `node tests/e2e/e2e.mjs [--shots=carpeta]` |
| Iconos | `npm run icons` |
| Sincronizar versión | `npm run version:sync` |

## Estructura
```
index.html  sw.js  manifest.webmanifest  serve.mjs
css/styles.css
js/        módulos puros (clasificar, extraer, plantillas, motor, almacen, ocr-lineas) + app.js (DOM)
js/data/   plantillas por grupo de tono
js/vendor/ocr/  Tesseract.js 5.1.1 (Apache-2.0) y datos de español, copiados en local
tests/  tests/e2e/  tools/  docs/
```

## Cómo funciona
1. Clasifica el último mensaje por reglas (saludo, plan, risa, mensaje seco, silencio, etc.) y te enseña qué ha entendido.
2. Detecta temas (trabajo, comida, viajes, mascotas, «¿X o Y?»…), día y actividad, y cita esas palabras en respuestas marcadas «Sobre lo que dice».
3. Muestra 2 o 3 respuestas por cada tono; «Otras» renueva un tono sin repetir.
4. Aplica tus ajustes: expresiones propias, emojis, longitud y género.

## Documentación
- [Requisitos](docs/requisitos.md) · [Datos y migraciones](docs/datos-y-migraciones.md)

## Qué no hace
- No entiende el contexto fino: las respuestas a preguntas abiertas son comodines que conviene retocar.
- No envía nada a ningún sitio; copiar y pegar en el chat es manual.
- No sincroniza datos entre dispositivos: usa exportar e importar.
