export const heatPath = '/proyectos/zero-breakdown/climatizacion';

export const solutions = [
  {
    id: 'split',
    title: 'Una habitación',
    name: 'Split de pared',
    text: 'Para refrescar un salón, un dormitorio o un despacho con un equipo propio.',
  },
  {
    id: 'multisplit',
    title: 'Varias estancias',
    name: 'Multisplit',
    text: 'Varios equipos interiores conectados a una sola unidad exterior.',
  },
  {
    id: 'conductos',
    title: 'Toda la vivienda',
    name: 'Aire por conductos',
    text: 'El aire llega por rejillas. Valoramos el falso techo y la preinstalación.',
  },
  {
    id: 'locales',
    title: 'Locales y oficinas',
    name: 'Climatización comercial',
    text: 'Cassette, conductos o sistemas por zonas según el tamaño y el uso del local.',
  },
];

export const guides = [
  {
    id: 'split-o-conductos',
    title: '¿Split o aire por conductos?',
    intro:
      'Empieza por contar cuántas estancias necesitas climatizar y revisar si ya hay preinstalación.',
    sections: [
      [
        'Cuándo valorar un split',
        'Si el calor se concentra en una estancia, un equipo de pared puede resolverlo con una intervención localizada. Para varias habitaciones, compara equipos independientes con un multisplit y revisa dónde pueden ir las unidades exteriores.',
      ],
      [
        'Cuándo valorar conductos',
        'Si quieres distribuir el aire por varias habitaciones y existe un falso techo adecuado, pide que revisen el espacio, las rejillas y el acceso para mantenimiento. Si la vivienda tiene preinstalación, conviene comprobar su estado y compatibilidad.',
      ],
      [
        'Qué contar al pedir presupuesto',
        'Indica cuántas habitaciones quieres climatizar, si dispones de preinstalación y dónde se podría situar la unidad exterior. Así se pueden comparar opciones para el mismo espacio.',
      ],
    ],
    service: 'aire-acondicionado',
  },
  {
    id: 'presupuesto-aire-acondicionado',
    title: 'Qué revisar en un presupuesto de aire acondicionado',
    intro:
      'Compara el equipo, el montaje y las condiciones de entrega de cada propuesta.',
    sections: [
      [
        'Equipo y montaje',
        'Busca la referencia del equipo, qué unidades se suministran y dónde se montarán. Comprueba qué longitud de tubería, soportes, desagüe y conexiones se incluyen.',
      ],
      [
        'Trabajos adicionales',
        'Pregunta por el desmontaje del equipo anterior, el acceso en altura, las canaletas, la albañilería y las adaptaciones eléctricas. Pide que los extras queden desglosados si los necesitas.',
      ],
      [
        'Puesta en marcha y asistencia',
        'Aclara qué incluye la puesta en marcha, qué documentación recibirás y a quién debes contactar si tienes una incidencia con el equipo o con el montaje.',
      ],
    ],
    service: 'aire-acondicionado',
  },
  {
    id: 'aerotermia-con-radiadores',
    title: '¿Puedo conservar mis radiadores con aerotermia?',
    intro:
      'La respuesta depende de cómo pierde calor tu vivienda y de la temperatura de agua que necesitan tus radiadores.',
    sections: [
      [
        'Qué debe revisarse',
        'Importan el tamaño de los radiadores, el aislamiento de la vivienda y la temperatura a la que trabaja el sistema actual. El estudio debe valorar las estancias en días fríos.',
      ],
      [
        'Qué opciones puedes comparar',
        'Según el resultado, puede plantearse conservar los radiadores, ampliar algunos o valorar otros emisores. Si también quieres refrigeración, coméntalo desde el principio para estudiar una solución compatible.',
      ],
      [
        'Qué preparar para la valoración',
        'Ten a mano el sistema actual, el consumo reciente si lo conoces y fotos de los radiadores. Estos datos orientan la primera conversación y permiten decidir qué hay que comprobar en la visita.',
      ],
    ],
    service: 'aerotermia',
  },
];

export const pageDescriptions: Record<string, [string, string]> = {
  '': [
    'Venta e instalación de aire acondicionado y aerotermia',
    'Climatización para viviendas, comercios y oficinas. Compara opciones de aire acondicionado y aerotermia y prueba el recorrido de presupuesto.',
  ],
  'aire-acondicionado': [
    'Aire acondicionado para viviendas y negocios',
    'Compara split de pared, multisplit, aire por conductos y climatización para locales.',
  ],
  aerotermia: [
    'Instalación de aerotermia en Madrid',
    'Explora opciones de calefacción, refrigeración y agua caliente, desde una reforma hasta la sustitución de una caldera.',
  ],
  servicios: [
    'Servicios de climatización en Madrid',
    'Instalación de aire acondicionado y aerotermia, mantenimiento y asistencia ante averías en Madrid.',
  ],
  empresa: [
    'Quiénes somos',
    'Conoce la propuesta de ZeroHeat y cómo se organiza un trabajo de climatización de principio a fin.',
  ],
  guias: [
    'Guías de climatización',
    'Resuelve dudas sobre aire acondicionado, presupuestos y aerotermia con radiadores.',
  ],
  contacto: [
    'Pide tu presupuesto',
    'Prueba el formulario de presupuesto de ZeroHeat para una instalación, un mantenimiento o una avería.',
  ],
};

export const aerothermalEmitters = [
  {
    title: 'Suelo radiante y refrescante',
    reuse: 'El circuito existente, si es compatible y está en buen estado.',
    work: 'Revisar el circuito o levantar el pavimento si hay que instalarlo desde cero.',
    cooling:
      'Posible si el sistema se diseña para refrescar y controla la condensación.',
  },
  {
    title: 'Radiadores',
    reuse:
      'Los radiadores que puedan calentar las estancias a la temperatura de agua prevista.',
    work: 'Comprobar el rendimiento de cada radiador y ampliar o sustituir los que se queden cortos.',
    cooling: 'Los radiadores convencionales se destinan a calefacción.',
  },
  {
    title: 'Fancoils',
    reuse:
      'Equipos y tuberías existentes que sean compatibles con la nueva instalación.',
    work: 'Prever conexiones de agua, alimentación eléctrica y desagüe de condensados si se usan para enfriar.',
    cooling:
      'Pueden dar frío y calor si el conjunto se dimensiona para ambos usos.',
  },
];

export const aerothermalQuestions = [
  [
    '¿Puedo conservar mis radiadores?',
    'Depende del aislamiento, del tamaño de cada radiador y de la temperatura de agua que necesites. La valoración comprueba si puedes conservarlos o si alguno necesita más superficie.',
  ],
  [
    '¿Qué necesito para una primera valoración?',
    'Indica el municipio, el tipo de vivienda, cómo calientas ahora la casa y si quieres añadir refrigeración o agua caliente. Si tienes a mano el consumo reciente, inclúyelo.',
  ],
  [
    '¿Qué se revisa antes de dar precio?',
    'Se comprueba dónde irían la unidad exterior y el depósito, qué emisores puedes aprovechar y si hacen falta adaptaciones. El presupuesto debe detallar esos trabajos.',
  ],
  [
    '¿Cuánta obra hará falta?',
    'Depende de lo que se pueda reutilizar. Adaptar radiadores existentes y montar un suelo radiante desde cero son intervenciones de alcance distinto.',
  ],
] as const;

export const contactHints: Readonly<Record<string, string>> = {
  default: 'Indica si necesitas un equipo nuevo o ayuda con uno instalado.',
  'aire-acondicionado':
    'Indica cuántas estancias quieres climatizar y si ya hay preinstalación.',
  aerotermia:
    'Indica qué sistema tienes ahora y si vas a sustituir la caldera, reformar o construir.',
  mantenimiento:
    'Indica la marca, el modelo y cuándo se hizo la última revisión, si lo sabes.',
  averia:
    'Indica el modelo, qué falla y si la pantalla muestra un código de error.',
  asesoramiento:
    'Cuéntanos qué espacio quieres climatizar y qué dudas tienes sobre el montaje.',
};

export const installationExamples = [
  {
    title: 'Aire acondicionado para un dormitorio',
    problem:
      'El dormitorio se recalienta por la tarde y es la única estancia que necesita refrigeración.',
    solution: 'Un split de pared dedicado a esa habitación.',
    scope:
      'Ubicación de ambas unidades, recorrido de tuberías, salida del desagüe y puesta en marcha.',
  },
  {
    title: 'Cambio de caldera en una vivienda con radiadores',
    problem:
      'La vivienda necesita renovar la calefacción y quiere aprovechar los radiadores si es viable.',
    solution: 'Valorar una bomba de calor aire-agua y comprobar cada radiador.',
    scope:
      'Aislamiento y consumo previo, espacio para los equipos y adaptaciones de tuberías o emisores.',
  },
];
