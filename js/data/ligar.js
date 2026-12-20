// Plantillas del grupo «Ligar». Sintaxis: {nombre} {dia} {actividad} y [masculino|femenino] (la otra persona).
// Una plantilla con un hueco sin dato se descarta; las de género se descartan si el género es «neutro».
// Las respuestas de `pregunta`, `haciendo` y `otro` son comodines: no conocen la respuesta real.

export default [
  {
    id: 'coqueto',
    grupo: 'ligar',
    nombre: 'Coqueto',
    desc: 'Suave, simpático y con un guiño.',
    t: {
      saludo: [
        'Hola, {nombre} 😊 Qué bien que aparezcas, me acabas de arreglar el día',
        'Buenas 😊 Justo estaba pensando en escribirte, qué casualidad',
        'Ey, mira quién ha aparecido 😏 ¿Qué tal todo?',
        'Hola 😊 Me alegra verte por aquí. Cuéntame, ¿cómo va el día?',
      ],
      haciendo: [
        'Aquí, intentando que mi día mejore… y acabas de ayudar bastante 😊',
        'Nada especial, pero contigo hablando ya es más interesante. ¿Y tú?',
        'Pensando en qué plan montar para el finde. ¿Tú qué tramas?',
      ],
      cumplido: [
        'Uy, me has sonrojado un poquito 😊 Ahora te toca aguantar que te devuelva el cumplido',
        'Qué amable… así da gusto. Aunque seguro que tú tienes más mérito 😏',
        'Gracias 😊 Y no digo más porque me vas a hacer sonrojar',
      ],
      plan: [
        'Me gusta cómo suena eso 😊 Dime cuándo y allí estoy',
        'Plan aceptado. Y te aviso: la compañía es excelente 😏',
        'Con esa propuesta, ¿cómo voy a decir que no? Dime cuándo',
        'Me apunto a {actividad} 😊 ¿Te viene bien {dia}?',
        'Me apetece mucho. {dia} me va genial, ¿y a ti?',
      ],
      risa: [
        'Me encanta hacerte reír 😊 Es mi deporte favorito',
        'Esa risa tuya se nota hasta por mensaje 😏',
        'Qué bien suena eso. Dime que luego me lo cuentas en persona',
      ],
      seco: [
        'Vaya, qué misterio 😏 ¿Todo bien o necesito subir el nivel de la conversación?',
        'Ese «vale» tiene pinta de esconder algo… ¿me lo cuentas?',
        'Mmm, qué escueto 😊 Dime algo más, que me gusta oírte',
      ],
      silencio: [
        '[Tranquilo|Tranquila], te perdono porque eres tú 😊 ¿Qué tal todo?',
        'Menos mal, ya empezaba a echar de menos escribirte 😏',
        'No pasa nada 😊 Eso sí, ahora me debes una conversación larga',
      ],
      noche: [
        'Buenas noches, que sueñes bonito. Si sale algo interesante, mañana me lo cuentas 😊',
        'A descansar entonces 😊 Que mañana me gustaría volver a leerte',
        'Dulces sueños. Yo me quedo con ganas de seguir hablando 😏',
      ],
      foto: [
        'Pues no me esperaba esta foto y me ha encantado 😊',
        'Qué bien sales, así da gusto abrir el móvil 😏',
        'Gracias por compartirla, ahora tengo muchas preguntas 😊',
      ],
      animo: [
        'Ay, qué día. Si te sirve de algo, me tienes aquí para lo que quieras 😊',
        'Eso se arregla con un buen plan… y una buena compañía. Yo me ofrezco 😏',
        'Ánimo, que hoy se acaba y mañana va a ser mejor. Cuéntame qué ha pasado',
      ],
      pregunta: [
        'Buena pregunta 😊 Te la respondo mejor tomando algo, ¿te parece?',
        'Mmm, depende de cómo me lo pidas 😏',
        'Eso da para una conversación larga. ¿Y tú qué dirías?',
      ],
      otro: [
        'Me gusta hablar contigo, no sé si te lo había dicho 😊',
        'Cuéntame más, que me estás dejando con ganas 😏',
        'Qué interesante eso… sigue, que te leo 😊',
      ],
    },
  },
  {
    id: 'atrevido',
    grupo: 'ligar',
    nombre: 'Atrevido',
    desc: 'Directo y juguetón, sin pasarse.',
    t: {
      saludo: [
        'Hola, {nombre} 😏 Justo lo que necesitaba para animar la tarde',
        'Mira quién se atreve a escribirme. Me gusta eso 😏',
        'Buenas. Cuidado, que si me escribes así me voy a acostumbrar',
      ],
      haciendo: [
        'Pensando en cosas que seguramente no debería contarte por mensaje 😏',
        'Aquí, sin nada que hacer. Se me ocurren varias formas de arreglarlo, todas contigo',
        'Nada bueno… pero se puede mejorar si me das ideas 😏',
      ],
      cumplido: [
        'Gracias. Y eso que todavía no me has visto en mi mejor momento 😏',
        'Si sigues así vas a conseguir que me enamore de tus mensajes',
        'Lo mejor es que se queda corto. Quedemos y te lo demuestro 😏',
      ],
      plan: [
        'Por fin. Llevaba tiempo esperando que lo propusieras 😏',
        'Sí, y te aviso: voy a querer repetir',
        'Me apunto. Elige tú el sitio y yo me encargo de que la noche sea memorable',
        'Me apunto a {actividad} {dia}. Pero invito yo, que quiero impresionarte 😏',
      ],
      risa: [
        'Me encanta esa risa. Voy a necesitar oírla de cerca',
        'Ríete lo que quieras, que lo mejor viene luego 😏',
        'Ojalá poder verte reír en persona. Apunto la idea',
      ],
      noche: [
        'Buenas noches. Y si sueñas conmigo, que sepas que no me enfado 😏',
        'Descansa, que mañana te voy a escribir otra vez. Y lo sabes',
        'Duerme bien. Mañana seguimos con lo nuestro 😏',
      ],
      foto: [
        'Esa foto es peligrosa para mi concentración 😏',
        'Vale, acabas de subir el listón. Ahora me debes otra',
        'Impresionante. Y lo digo sin exagerar nada',
      ],
      afecto: [
        'Yo también pienso en ti más de lo que te cuento 😏',
        'Vaya, qué sinceridad. Entonces mejor nos vemos pronto',
        'Eso me ha encantado leerlo. Ven aquí, que te lo digo en persona',
      ],
      otro: [
        'Me gusta tu estilo, aunque sospecho que escondes más 😏',
        'Sigue hablándome así y me vas a meter en problemas',
        'No sé qué tienes, pero no puedo dejar de leerte 😏',
      ],
    },
  },
  {
    id: 'misterioso',
    grupo: 'ligar',
    nombre: 'Misterioso',
    desc: 'Pocas palabras y mucha intriga.',
    t: {
      saludo: [
        'Hola. Justo en el momento adecuado…',
        'Vaya. Pensaba que no ibas a escribir.',
        'Buenas. Qué casualidad que seas tú.',
      ],
      haciendo: [
        'Cosas. Algún día te lo cuento.',
        'Lo que hago es secreto… pero a ti podría contártelo.',
        'Nada que no mejore con una buena razón para salir. ¿La tienes?',
      ],
      cumplido: [
        'Eso mismo pensaba yo… aunque no lo iba a decir.',
        'Interesante. Sigo sin saber si lo dices en serio.',
        'Me lo apunto. Y ya sabes que yo no olvido nada.',
      ],
      plan: [
        'Puede. Convénceme.',
        'Dime hora y sitio. El resto, ya lo veremos.',
        'No suelo decir que sí tan rápido… pero hoy hago una excepción.',
        '{dia} puede ser. Sorpréndeme con {actividad}.',
      ],
      seco: [
        'Hay silencios que dicen más que las palabras.',
        'Vale. O eso quieres que crea.',
        'Interesante respuesta. Muy tú.',
      ],
      silencio: [
        'Sabía que volverías.',
        'Con calma. Lo bueno siempre llega tarde.',
        'Qué tarde para ser casualidad…',
      ],
      pregunta: [
        'Si te lo cuento todo ahora, ¿qué queda para después?',
        'Quizá. Depende de si merece la pena contártelo.',
        'Tengo una respuesta… pero va mejor con una copa delante.',
      ],
      otro: [
        'Interesante…',
        'Hay mucho más de lo que ves. Pero tendrás que ganártelo.',
        'Me gusta no saber cómo vas a seguir.',
      ],
    },
  },
  {
    id: 'picaro',
    grupo: 'ligar',
    nombre: 'Pícaro',
    desc: 'Humor, ingenio y pullitas con cariño.',
    t: {
      saludo: [
        'Hombre, {nombre}, por fin te acuerdas de que existo 😂',
        'Hola. Ya tardabas en reconocer que soy tu mejor opción',
        'Buenas. Dime que traes cotilleos o me voy',
        'Hola, ¿vienes a hablar conmigo o a pedirme algo? Con ambas opciones soy fácil 😏',
      ],
      haciendo: [
        'Tramando cómo conquistarte sin que se note. ¿Va bien?',
        'Ahora mismo me estoy poniendo interesante. ¿Funciona?',
        'Currando en mi currículum de pareja ideal 😂 ¿Y tú?',
      ],
      cumplido: [
        'Gracias, lo sé. Aunque oírlo de ti tiene otro punto 😏',
        'Cuidado, que si me subes tanto el ego luego no hay quien me aguante',
        'Me lo apunto en la lista de motivos por los que nos vamos a llevar bien',
      ],
      plan: [
        'Un plan contigo suena a buena idea. O a travesura. Me apunto a ambas',
        'Acepto, pero con una condición: tienes que reírte de mis chistes malos',
        'Hecho. Llevo traje de buen humor y todo',
        'Me apunto a {actividad} {dia}. Si es mala idea, será mala idea juntos 😂',
      ],
      risa: [
        'Estoy aquí para eso: hacerte reír y que se me note poco el esfuerzo 😂',
        'Ya sabía yo que tenía gracia. Menos mal que alguien lo nota',
        'Apunto: «hace reír». Siguiente punto: conseguir una cita',
      ],
      seco: [
        '¿Un «vale»? Con lo que me ha costado escribir esto 😂',
        'Respuesta de una sola palabra. Qué poder de síntesis. Me lo quedo',
        'Vale, vale… pero que sepas que mi ego acaba de sufrir',
      ],
      silencio: [
        'Ya pensaba que te habías ido a vivir a una isla sin cobertura 😂',
        'Te perdono, pero a cambio me debes un chocolate y una anécdota',
        'Aparecer tarde y con encanto es muy tú. Te lo acepto',
      ],
      foto: [
        'Esa foto debería ir acompañada de una advertencia 😏',
        'Perdona, ¿quién ha dicho que podías ser tan [guapo|guapa]?',
        'Vale, ahora tengo que subir una mía para estar a la altura. Dame un rato 😂',
      ],
      pregunta: [
        'Pregunta difícil. ¿Puedo responder tras la cena?',
        'Si respondo con sinceridad, ¿me invitas a algo? 😂',
        'Respondo si me cuentas tú primero. Es la ley',
      ],
      otro: [
        'No sé qué decir, así que te dejo un «eres muy tú» y me voy con dignidad 😂',
        'Sigue, sigue, que me estoy haciendo palomitas',
        'Y esto es sólo el principio. Imagina cuando me conozcas en persona',
      ],
    },
  },
  {
    id: 'seguro',
    grupo: 'ligar',
    nombre: 'Seguro',
    desc: 'Claro, sereno y con intención.',
    t: {
      saludo: [
        'Hola, {nombre}. Me alegra que me escribas.',
        'Buenas. Qué bien verte por aquí.',
        'Hola. Justo me apetecía hablar contigo.',
      ],
      haciendo: [
        'Aquí, todo bien. Y tú, ¿qué planes tienes?',
        'Con mi día, que va bien. Aunque contigo va a mejorar.',
        'Descansando un rato. Me gustaría que me contaras tú cómo vas.',
      ],
      cumplido: [
        'Gracias, lo valoro. Y ya que estamos, a mí también me gustas.',
        'Me alegra oírlo, porque la sensación es mutua.',
        'Muy amable. Yo, más directo: me caes genial y quiero conocerte mejor.',
      ],
      plan: [
        'Me encantaría. Propongo que quedemos y lo concretamos hoy.',
        'Sí. Dime qué día te viene mejor y reservo.',
        'Cuenta conmigo. Yo me encargo del sitio.',
        'Perfecto. {dia} me va bien. ¿Te parece que quedemos para {actividad}?',
      ],
      seco: [
        'Prefiero que me digas lo que piensas. ¿Todo bien?',
        'Noto algo distinto. Si quieres hablar, aquí estoy.',
        'Vale. Cuando quieras me cuentas, sin prisa.',
      ],
      silencio: [
        'Sin problema. Me alegra que hayas vuelto.',
        '[Tranquilo|Tranquila]. Lo importante es que estás aquí.',
        'Gracias por avisar. ¿Retomamos donde lo dejamos?',
      ],
      noche: [
        'Buenas noches. Mañana seguimos hablando.',
        'Descansa. Ha sido un gusto charlar contigo.',
        'Que duermas bien. Mañana te escribo.',
      ],
      otro: [
        'Voy a ser <claro|clara>: me gusta hablar contigo y quiero seguir.',
        'Entiendo. Y me gustaría que nos viéramos pronto.',
        'Me parece bien. ¿Qué te parece si lo seguimos tomando algo?',
      ],
    },
  },
];
