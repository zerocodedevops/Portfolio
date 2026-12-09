export const blackoutPath = '/proyectos/zero-breakdown/electricidad';

export const blackoutNavLinks: Array<[string, string]> = [
  ['', 'Inicio'],
  ['viviendas', 'Viviendas'],
  ['comunidades', 'Comunidades'],
  ['recarga-ve', 'Recarga VE'],
  ['empresas', 'Comercios'],
  ['guias', 'Guías'],
  ['contacto', 'Contacto'],
];

export const blackoutSegments = [
  {
    id: 'viviendas',
    eyebrow: 'Particulares y reformas',
    title: 'Instalaciones en viviendas',
    summary:
      'Renovación de cuadros eléctricos, cableado completo en reformas, boletines CIE y solución rápida de averías domésticas sin obras innecesarias.',
    to: `${blackoutPath}/viviendas`,
    cta: 'Ver servicios para viviendas',
  },
  {
    id: 'comunidades',
    eyebrow: 'Fincas y administradores',
    title: 'Comunidades y cuartos de contadores',
    summary:
      'Centralización y reforma de cuartos de contadores, iluminación LED con sensores de presencia y mantenimiento eléctrico para portales y garajes.',
    to: `${blackoutPath}/comunidades`,
    cta: 'Ver servicios para comunidades',
  },
  {
    id: 'recarga-ve',
    eyebrow: 'Movilidad eléctrica · ITC-BT-52',
    title: 'Puntos de recarga para coche eléctrico',
    summary:
      'Instalación de cargadores wallbox en garajes comunitarios y viviendas unifamiliares, con gestión de protecciones, balanceo de carga y certificado.',
    to: `${blackoutPath}/recarga-ve`,
    cta: 'Ver puntos de recarga',
  },
  {
    id: 'empresas',
    eyebrow: 'Locales, oficinas y pymes',
    title: 'Comercios, oficinas y ahorro energético',
    summary:
      'Cuadros trifásicos, iluminación comercial, alumbrado de emergencia, revisión de potencia contratada y auditorías para reducir la factura eléctrica.',
    to: `${blackoutPath}/empresas`,
    cta: 'Ver soluciones para negocios',
  },
] as const;

export const blackoutProcess = [
  [
    '01',
    'Escuchamos qué ocurre y revisamos tu cuadro',
    'Valoramos si necesitas una reparación puntual, una reforma parcial o un boletín eléctrico, sin presupuestos inflados.',
  ],
  [
    '02',
    'Presupuesto claro por partidas',
    'Detallamos materiales homologados, protecciones, mano de obra y trámites de legalización antes de empezar.',
  ],
  [
    '03',
    'Trabajo limpio, seguro y certificado',
    'Cumplimos el REBT y la normativa de PRL, probamos cada circuito con analizador y entregamos documentación al día.',
  ],
];

export const blackoutTrustPoints = [
  [
    'Instalador autorizado REBT',
    'Emisión de Certificados de Instalación Eléctrica (boletines CIE) para altas nuevas, aumentos de potencia o cambios de titular.',
  ],
  [
    'Primeras marcas en protecciones',
    'Trabajamos con aparamenta y cableado libre de halógenos de fabricantes reconocidos para evitar disparos y averías recurrentes.',
  ],
  [
    'Trato directo en Madrid',
    'Hablas directamente con el técnico que visita tu vivienda, comunidad o local, con horarios acordados y sin intermediarios.',
  ],
];

export const blackoutServicesList = [
  [
    'Cuadros eléctricos y protecciones',
    'Sustitución de cuadros antiguos, instalación de diferenciales superinmunizados, protectores contra sobretensiones transitorias y permanentes.',
  ],
  [
    'Boletines eléctricos (CIE)',
    'Inspección de la instalación, mediciones de aislamiento y puesta a tierra, y tramitación oficial ante Industria en la Comunidad de Madrid.',
  ],
  [
    'Reforma de cuartos de contadores',
    'Actualización de centralizaciones antiguas, sustitución de fusibles, derivaciones individuales y coordinación con distribuidora.',
  ],
  [
    'Averías y cortes de suministro',
    'Localización de fugas a tierra, saltos de diferencial, cortocircuitos y sustitución de mecanismos o líneas dañadas.',
  ],
  [
    'Puntos de recarga VE (Wallbox)',
    'Tendido desde contador o cuadro, protecciones dedicadas, balanceo dinámico de potencia y legalización ITC-BT-52.',
  ],
  [
    'Auditoría y ahorro energético',
    'Estudio de consumo real, ajuste de potencia contratada, paso a LED con detectores de presencia en comunidades y control de reactiva.',
  ],
];

export const blackoutFaqs = [
  [
    '¿Cuándo es obligatorio renovar el cuadro eléctrico de una vivienda?',
    'Cuando tiene fusibles antiguos, carece de diferencial de 30 mA, no incluye protección contra sobretensiones o sufre disparos frecuentes al usar varios electrodomésticos.',
  ],
  [
    '¿Necesito permiso de la comunidad para instalar un cargador de coche eléctrico?',
    'No necesitas aprobación por votación para instalarlo en tu plaza de garaje: la Ley de Propiedad Horizontal solo exige comunicarlo por escrito previamente al presidente o administrador.',
  ],
  [
    '¿Cuánto tarda la tramitación de un boletín eléctrico (CIE)?',
    'Tras revisar la instalación y realizar las mediciones reglamentarias, emitimos y registramos el certificado en pocos días hábiles si la instalación cumple normativa.',
  ],
  [
    '¿Trabajáis con comunidades de propietarios y administradores de fincas?',
    'Sí. Realizamos tanto pequeñas reparaciones en portales y garajes como renovaciones completas de cuartos de contadores y planes de ahorro energético con iluminación LED.',
  ],
];

export const blackoutContactOptions: Array<[string, string]> = [
  ['vivienda', 'Instalación o reforma en vivienda'],
  ['averia', 'Avería eléctrica'],
  ['boletin', 'Boletín eléctrico (CIE)'],
  ['comunidad', 'Comunidad o cuarto de contadores'],
  ['recarga', 'Punto de recarga coche eléctrico'],
  ['comercio', 'Comercio, oficina o ahorro energético'],
];

export const blackoutContactHints: Record<string, string> = {
  default: 'Cuéntanos qué necesitas y en qué zona de Madrid está la instalación.',
  averia: 'Indica qué zonas se han quedado sin luz, cuándo empezó el problema y si el corte se repite.',
  vivienda:
    'Indica si se trata de una avería, un cambio de cuadro eléctrico o una reforma.',
  boletin:
    'Dinos si el boletín es para un alta nueva, un aumento de potencia o una reforma.',
  comunidad:
    'Indica el número aproximado de viviendas o si necesitas revisar el cuarto de contadores.',
  recarga:
    'Señala si el garaje es comunitario o unifamiliar y la planta aproximada de la plaza.',
  comercio:
    'Cuéntanos la actividad del local, si es monofásico o trifásico y qué mejora buscas.',
};

export interface BlackoutGuide {
  id: string;
  title: string;
  intro: string;
  service: string;
  sections: Array<[string, string]>;
}

export const blackoutGuides: BlackoutGuide[] = [
  {
    id: 'cuando-cambiar-cuadro-electrico',
    title: 'Señales de que tu cuadro eléctrico necesita una actualización',
    intro:
      'Un cuadro antiguo sin diferencial de alta sensibilidad o sin protector contra sobretensiones pone en riesgo tus electrodomésticos y la seguridad de la vivienda.',
    service: 'viviendas',
    sections: [
      [
        'Saltos continuos y calentamiento',
        'Si el diferencial salta sin motivo aparente o notas calor y zumbidos en los automáticos, los contactos internos pueden estar fatigados.',
      ],
      [
        'Protección frente a sobretensiones',
        'Las tormentas y maniobras en la red dañan placas electrónicas de calderas, frigoríficos y televisores. Un protector combinado evita averías costosas.',
      ],
      [
        'Diferenciales superinmunizados',
        'En viviendas con placas de inducción, aire acondicionado inverter o teletrabajo, evitan disparos intempestivos por armónicos.',
      ],
    ],
  },
  {
    id: 'cargador-coche-electrico-comunidad',
    title: 'Cómo instalar un punto de recarga en garaje comunitario sin problemas',
    intro:
      'Qué exige la ITC-BT-52 y qué pasos seguimos para dejar tu cargador listo, seguro y con carga dinámica para no disparar el contador.',
    service: 'recarga-ve',
    sections: [
      [
        'Comunicación previa a la comunidad',
        'Solo es necesario entregar un escrito informativo a la administración o presidencia antes de iniciar los trabajos en tu plaza.',
      ],
      [
        'Desde tu contador o cuadro de vivienda',
        'Valoramos el recorrido más limpio y corto bajo tubo homologado libre de halógenos hasta el cuarto de contadores.',
      ],
      [
        'Control dinámico de potencia',
        'Un pinza amperimétrica ajusta la carga del coche en tiempo real según el consumo de tu casa para que no tengas que subir potencia contratada.',
      ],
    ],
  },
  {
    id: 'ahorro-energetico-comunidades',
    title: 'Cómo reducir la factura eléctrica en tu comunidad de propietarios',
    intro:
      'Iluminación LED sectorizada, detectores de presencia y ajuste de potencia contratada suelen amortizarse en pocos meses.',
    service: 'comunidades',
    sections: [
      [
        'Sustitución de tubos y temporizadores',
        'Cambiar fluorescentes antiguos en garajes y rellanos por luminarias LED con sensor reduce el consumo de zonas comunes de forma inmediata.',
      ],
      [
        'Revisión de potencia contratada',
        'Muchas fincas pagan por una potencia pensada para ascensores y alumbrado antiguo que hoy ya no necesitan.',
      ],
      [
        'Cuarto de contadores en regla',
        'Mantener la centralización limpia, ventilada y con protecciones actualizadas evita cortes generales y sanciones en inspecciones.',
      ],
    ],
  },
  {
    id: 'cuando-necesitas-boletin-cie',
    title: 'Cuándo necesitas un boletín eléctrico (CIE) en Madrid',
    intro:
      'Alta de suministro, aumento de potencia por encima del máximo admisible, cambio de monofásico a trifásico o instalaciones de más de 20 años.',
    service: 'viviendas',
    sections: [
      [
        'Qué comprobamos antes de emitirlo',
        'Revisamos sección de conductores, puesta a tierra, diferenciales, protecciones y estado de los mecanismos.',
      ],
      [
        'Pequeñas correcciones previas',
        'Si falta un protector contra sobretensiones o hay algún defecto leve, lo corregimos en el momento antes de registrar el certificado.',
      ],
    ],
  },
];
