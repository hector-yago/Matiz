// Grupo «Delicadas»: decir que no, poner límites, retomar contacto y cortar con respeto.

export default [
  {
    id: 'rechazo',
    grupo: 'delicadas',
    nombre: 'Rechazo amable',
    desc: 'Decir que no sin hacer daño.',
    t: {
      saludo: [
        'Hola, {nombre}. Gracias por escribirme. Quiero ser <sincero|sincera>: me caes bien, pero no busco nada más que amistad',
        'Hola. Te agradezco el interés, pero prefiero dejarlo en una buena relación sin más',
        'Hola 😊 Me alegra hablar contigo, aunque quiero que quede claro que solo te veo como amistad',
      ],
      haciendo: [
        'Aquí, con mis cosas. Quiero ser <claro|clara> contigo: me gusta hablar, pero no busco nada más',
        'Tranquilidad total por aquí. Solo quería decirte que valoro nuestra amistad tal y como está',
        'Bien, gracias. Y prefiero ser <sincero|sincera>: no quiero que te confundas conmigo',
      ],
      cumplido: [
        'Muchas gracias, de verdad, me halaga. Pero no siento lo mismo y no quiero engañarte',
        'Qué detalle, te lo agradezco. Prefiero ser <claro|clara>: no busco una relación ahora mismo',
        'Te lo agradezco mucho. No te veo de esa manera, y te lo digo con todo el respeto',
      ],
      plan: [
        'Gracias por proponerlo, pero prefiero no quedar. Te deseo lo mejor',
        'Te agradezco la invitación, pero no me apetece. Espero que lo entiendas',
        'Mejor no. No quiero darte falsas esperanzas, y por eso prefiero decírtelo claro',
      ],
      afecto: [
        'Gracias por tu sinceridad. No siento lo mismo y no me parece justo para ti fingirlo',
        'Valoro mucho lo que me dices, pero no puedo corresponderte. Te deseo lo mejor',
        'Te lo agradezco de corazón. Prefiero ser <claro|clara> antes que hacerte daño después',
      ],
      otro: [
        'Quiero ser <honesto|honesta> contigo: me caes muy bien, pero no veo futuro entre nosotros',
        'Gracias por tu interés. Creo que lo mejor es dejarlo aquí, con todo el cariño',
        'Prefiero ser <sincero|sincera> ahora a hacerte perder el tiempo. Te deseo lo mejor',
      ],
    },
  },
  {
    id: 'limites',
    grupo: 'delicadas',
    nombre: 'Poner límites',
    desc: 'Firme y educado cuando algo no te gusta.',
    t: {
      cumplido: [
        'Agradezco el comentario, pero prefiero que hablemos de otra manera',
        'Me incomoda un poco ese tipo de comentarios. Prefiero que no insistas',
        'Gracias, pero prefiero mantener un trato más neutro',
      ],
      plan: [
        'No me apetece quedar en estas condiciones. Si cambia algo, te lo digo yo',
        'Prefiero que vayamos más despacio. No quiero sentirme <presionado|presionada>',
        'No voy a poder. Y te pido que no insistas, por favor',
      ],
      foto: [
        'Prefiero que no me mandes ese tipo de fotos. Gracias por entenderlo',
        'No me siento <cómodo|cómoda> con esto. Te pido que no lo repitas',
        'Por favor, no me envíes más fotos así',
      ],
      haciendo: [
        'No me gusta que me pidas tantas explicaciones. Prefiero mi espacio',
        'Te lo cuento si me apetece. Ahora mismo prefiero no entrar en detalles',
        'Es mi plan y prefiero llevarlo a mi ritmo. Gracias por entenderlo',
      ],
      pregunta: [
        'Esa pregunta es personal y prefiero no responderla',
        'No me siento <cómodo|cómoda> hablando de eso. Cambiemos de tema, por favor',
        'Prefiero no contestar a esto. Gracias por respetarlo',
      ],
      afecto: [
        'Necesito que vayamos con calma, no quiero precipitar nada',
        'Entiendo lo que sientes, pero no quiero que me agobies con mensajes',
        'Me importas, pero necesito que respetes mis tiempos',
      ],
      otro: [
        'Voy a ser <claro|clara>: esto no me parece bien. Te pido respeto',
        'Prefiero que lo dejemos aquí. Gracias por entenderlo',
        'Te agradezco que lo respetes. Es importante para mí',
      ],
    },
  },
  {
    id: 'retomar',
    grupo: 'delicadas',
    nombre: 'Retomar contacto',
    desc: 'Volver a escribir tras un tiempo sin hablar.',
    t: {
      silencio: [
        'Hola, {nombre}. Hace tiempo que no hablamos y me apetecía saber cómo estás',
        'Hola, perdona la desaparición. ¿Cómo te va todo?',
        'Me acordé de ti y quise escribirte. ¿Qué tal estás?',
      ],
      saludo: [
        'Hola, cuánto tiempo. Me alegra volver a leerte, ¿cómo va todo?',
        'Buenas, {nombre}. Hacía tiempo que no sabía de ti. ¿Qué tal?',
        'Hola. Pensé en ti el otro día y me dieron ganas de escribirte',
      ],
      haciendo: [
        'Pues aquí, con muchas novedades. ¿Y tú, qué es de tu vida?',
        'Un poco de todo. Me gustaría ponerme al día contigo',
        'Tengo cosas que contarte. ¿Te viene bien una llamada o un café?',
      ],
      seco: [
        'Gracias por contestar. Sé que ha pasado tiempo, y me alegro de que estés bien',
        'Entiendo que haya sido raro. Solo quería saludar y no incomodarte',
        'Gracias. Si prefieres que lo dejemos así, lo respeto',
      ],
      otro: [
        'Me alegra hablar contigo otra vez. ¿Te apetece ponernos al día?',
        'Qué bien leerte. Tengo curiosidad por saber cómo te ha ido',
        'Me hace ilusión que hablemos de nuevo. Cuéntame',
      ],
    },
  },
  {
    id: 'cortar',
    grupo: 'delicadas',
    nombre: 'Cerrar con respeto',
    desc: 'Terminar una conversación o relación sin dramas.',
    t: {
      afecto: [
        'Te quiero mucho, pero creo que ya no podemos seguir así. Prefiero ser <sincero|sincera>',
        'Siempre tendrás un sitio en mi vida, pero lo nuestro ha llegado a su fin',
        'Necesito decirte esto con calma y con cariño: creo que lo mejor es dejarlo',
      ],
      plan: [
        'Prefiero no quedar más. Te agradezco todo y te deseo lo mejor',
        'Creo que no tiene sentido seguir quedando. Gracias por todo',
        'No quiero seguir alargando esto. Cuídate mucho',
      ],
      silencio: [
        'Siento mucho haber desaparecido. Prefiero decírtelo claro: no voy a retomar esto',
        'Gracias por tu paciencia. Creo que es mejor cerrar aquí',
        'No quiero hacerte esperar más. Lo mejor es que cada uno siga su camino',
      ],
      seco: [
        'Creo que ya está todo dicho. Gracias por todo, de verdad',
        'Entiendo. Dejémoslo aquí con respeto',
        'Mejor así. Te deseo lo mejor',
      ],
      otro: [
        'Ha sido bonito mientras duró. Gracias por todo y cuídate mucho',
        'Prefiero cerrar esta etapa con cariño. Te deseo lo mejor',
        'Gracias por todo lo vivido. Es hora de seguir cada uno por su lado',
      ],
    },
  },
];
