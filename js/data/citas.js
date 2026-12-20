// Grupo «Citas»: para pasar de la conversación a quedar y para llevar bien las primeras veces.

export default [
  {
    id: 'cercano',
    grupo: 'citas',
    nombre: 'Cercano',
    desc: 'Natural y amable, como entre dos que se caen bien.',
    t: {
      saludo: [
        'Hola, {nombre} 😊 ¿Qué tal ha ido el día?',
        'Buenas 😊 Qué alegría leerte. ¿Cómo estás?',
        'Hola 😊 Justo me acordaba de ti. ¿Qué cuentas?',
      ],
      haciendo: [
        'Pues aquí, con mi día de siempre 😊 ¿Y tú, qué tal?',
        'Descansando un poco. ¿Tú has hecho algo interesante hoy?',
        'Nada especial, pero ya me cuentas tú y me animas 😊',
      ],
      cumplido: [
        'Qué detalle, gracias 😊 Me ha hecho ilusión leerlo',
        'Muchas gracias, qué [majo|maja] eres. A mí me pasa igual contigo 😊',
        'Me has alegrado la tarde, de verdad. Gracias',
      ],
      plan: [
        'Me encantaría 😊 Dime cuándo te viene bien',
        'Claro que sí, me apetece mucho. ¿Qué día te va mejor?',
        'Plan perfecto. Yo soy flexible, tú dime',
        'Me apunto a {actividad}. ¿Te parece bien {dia}?',
        'Qué buena idea 😊 {dia} me viene genial',
      ],
      risa: [
        'Jajaja, me encanta que nos riamos tanto 😊',
        'Es que contigo es fácil 😊',
        'Jajaja, ya me estoy imaginando la escena',
      ],
      silencio: [
        '[Tranquilo|Tranquila], no pasa nada 😊 ¿Todo bien?',
        'Sin problema. Me alegro de que hayas vuelto',
        'No te preocupes, ya me imaginaba que estabas [liado|liada]. ¿Qué tal todo?',
      ],
      noche: [
        'Buenas noches 😊 Que descanses mucho y mañana me cuentas',
        'Que duermas bien. Hablamos mañana, ¿vale?',
        'Dulces sueños 😊 Ha sido un rato muy agradable',
      ],
      animo: [
        'Vaya, qué faena. ¿Quieres contármelo? Te escucho con calma',
        'Ánimo, de verdad. Si puedo hacer algo para que estés mejor, dime',
        'Qué día más duro. Tómate un respiro, y aquí estoy si te apetece hablar',
      ],
      foto: [
        'Qué buena foto 😊 Gracias por enseñármela',
        'Me ha gustado mucho, se nota que lo has pasado bien',
        'Qué bonita. ¿Dónde es?',
      ],
      pregunta: [
        'Buena pregunta 😊 Te cuento mejor si nos vemos y charlamos con calma',
        'Mmm, tendría que pensarlo. ¿Y tú qué opinas?',
        'Te respondo con gusto, pero antes dime qué piensas tú 😊',
      ],
      otro: [
        'Qué interesante, cuéntame un poco más 😊',
        'Me gusta cómo lo cuentas. ¿Y luego qué pasó?',
        'Me quedo con ganas de saber más. Sigue, que te leo',
      ],
    },
  },
  {
    id: 'plan',
    grupo: 'citas',
    nombre: 'Proponer plan',
    desc: 'Para concretar y quedar de una vez.',
    t: {
      saludo: [
        'Hola, {nombre} 😊 Oye, ¿te apetece que nos veamos esta semana?',
        'Buenas. ¿Qué te parece si quedamos y lo hablamos en persona?',
        'Hola 😊 Llevamos tiempo hablando… ¿nos tomamos algo?',
      ],
      haciendo: [
        'Pues quería proponerte algo: ¿te apetece tomar algo mañana?',
        'Estaba pensando en un plan para este finde. ¿Te vienes?',
        'Tengo una idea: un café tranquilo, sin prisas. ¿Qué día te va?',
      ],
      cumplido: [
        'Gracias 😊 Por cierto, me gustaría conocerte en persona. ¿Cenamos un día?',
        'Qué bonito. Pues entonces hay que vernos: ¿qué tal este fin de semana?',
        'Me has alegrado el día. ¿Quedamos y me lo cuentas mejor?',
      ],
      plan: [
        'Genial 😊 Propongo esta semana por la tarde. ¿Qué día te va bien?',
        'Perfecto, yo me encargo del sitio. ¿Te parece que quedemos a las 20:00?',
        'Hecho. Te escribo el sitio y la hora en un rato',
        'Me apunto a {actividad}. {dia}, ¿a qué hora te viene bien?',
        'Cerrado: {dia} para {actividad}. Yo busco el sitio',
      ],
      risa: [
        'Me encanta cómo te ríes. Esto hay que seguir en persona, ¿quedamos?',
        'Jajaja, pues esto en directo tiene que ser el doble de divertido. ¿Un café?',
        'Nos reímos mucho por aquí. ¿Y si nos reímos tomando algo?',
      ],
      seco: [
        'Vale 😊 Oye, ¿te apetece que quedemos un día y lo hablamos en persona?',
        'Entendido. Por cierto, si te apetece un plan, dime y lo organizamos',
        'Todo bien, ¿no? Si quieres desconectar, un café te lo arreglo yo',
      ],
      silencio: [
        'No pasa nada 😊 Para compensar, ¿te apetece que quedemos esta semana?',
        '[Tranquilo|Tranquila]. Retomamos con un plan: ¿tomamos algo?',
        'Me alegro de leerte. ¿Qué tal si quedamos y nos ponemos al día?',
      ],
      otro: [
        'Oye, ¿y si lo seguimos tomando algo? Me apetece verte',
        'Esto merece una conversación en persona. ¿Qué día te viene bien?',
        'Propongo algo sencillo: un café, un paseo y sin prisas. ¿Cuándo?',
      ],
    },
  },
];
