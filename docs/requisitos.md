# Requisitos (v1)

Origen: petición del usuario (2026-12-20). App solo para uso personal en iPhone, gratis y sin que los mensajes salgan del móvil.

| Id | Requisito | Verificación |
|---|---|---|
| R1 | Entrada por texto pegado o por captura de pantalla (OCR en el dispositivo). | e2e (OCR), `ocr-lineas.test` |
| R2 | Del OCR se usan solo los mensajes recibidos (burbujas de la izquierda). | `ocr-lineas.test`, e2e |
| R3 | Clasificar el mensaje en 13 tipos; el usuario puede corregir el tipo. | `clasificar.test`, e2e |
| R4 | Mostrar directamente 2-3 respuestas por cada tono, agrupados por relación (ligar, citas, pareja, amistad, delicadas). | `motor.test`, e2e |
| R5 | «Otras» renueva un tono sin repetir lo mostrado y priorizando lo no usado antes. | `motor.test`, e2e |
| R6 | Rellenar nombre, día y actividad detectados y adaptar género de la otra persona y de quien escribe. | `plantillas.test`, `datos.test` |
| R7 | Jerga propia (expresiones al empezar o terminar) con frecuencia nunca / a veces / siempre. | `plantillas.test`, e2e |
| R8 | Ajustes: emojis, longitud, respuestas por tono, tonos activos. | `motor.test`, `almacen.test`, e2e |
| R9 | Favoritos y plantillas propias; exportar, importar y borrar todo. | `almacen.test`, e2e |
| R11 | Mostrar lo que se ha entendido del mensaje (a qué responde, tipo, temas, día y plan) y poder cambiar el tipo; con captura, elegir entre solo recibidos o todo el texto. | e2e |
| R12 | Detectar temas (trabajo, comida, viajes, mascotas, preguntas sobre ti, «X o Y»…) y dar al menos una respuesta por tono que cite lo que dice el mensaje, marcada «Sobre lo que dice». | `temas.test`, e2e |
| R10 | Funciona sin conexión tras la primera visita; sin telemetría ni peticiones externas. | `sw.test`, e2e (modo sin conexión) |
