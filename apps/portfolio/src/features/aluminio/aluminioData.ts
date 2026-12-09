export const basePath = "/proyectos/zero-draft";
export const demoPhone = "+34 912 622 712";
export const demoPhoneLink = "+34912622712";
export const demoEmail = "admin@zerocode-devops.com";
export const demoWhatsApp = "https://wa.me/34912622712";

export const systems = [
	{ slug: "abatibles", title: "Ventanas abatibles", eyebrow: "Cierre de alto rendimiento", description: "Ventanas de apertura interior con opciones configurables para mejorar el aislamiento y adaptarse a cada estancia.", products: ["MILLENIUM PLUS 70", "PUERTA PLEGABLE", "COR80 INDUSTRIAL", "COR70 INDUSTRIAL", "COR80 HO", "COR70 HO", "ALG 75", "ALG 75 HO", "ALG 83", "ALG PUERTA", "ARS-72 HO", "PRS-72 PANEL", "RS-77 CE", "RS-65 CE"] },
	{ slug: "correderas", title: "Ventanas correderas", eyebrow: "Apertura que libera espacio", description: "Paños acristalados que se desplazan con suavidad y conectan la casa con el exterior.", products: ["COR VISION PLUS", "COR VISION EVOLUTION", "COR VISION", "IBIZA MINIMALISTA", "ALG SLIDE", "ALG VISTA", "CRS-140", "S-LIM"] },
	{ slug: "elevables", title: "Sistemas de apertura elevable", eyebrow: "Grandes huecos, apertura fácil", description: "Soluciones deslizantes elevables para hojas amplias, pensadas para facilitar el manejo cotidiano.", products: ["4700 ELEVABLE", "4900 HI", "MATRA 135", "ELEVABLE GR"] },
	{ slug: "muro-cortina", title: "Fachadas acristaladas", eyebrow: "Luz y continuidad visual", description: "Envolventes de vidrio y aluminio que aportan una imagen limpia a espacios residenciales y profesionales.", products: ["FACHADA TP 52", "FACHADA SG 52", "FACHADA ST 52"] },
	{ slug: "mallorquinas", title: "Contraventanas mallorquinas", eyebrow: "Sombra con carácter", description: "Lamas fijas u orientables que regulan la entrada de luz y suman textura a la fachada.", products: ["MALLORQUINA PRACTICABLE", "MALLORQUINA CORREDERA", "MALLORQUINA DE LAMAS"] },
] as const;

export const products = [
	{ slug: "acristalamientos", title: "Vidrio y aislamiento", description: "Composiciones de vidrio que ayudan a regular la temperatura, amortiguar el ruido y aportar protección.", image: "premium-double-glazing-new.jpg" },
	{ slug: "persianas", title: "Persianas y protección solar", description: "Más control sobre la luz y la privacidad, integrado con el diseño de tus ventanas.", image: "premium-shutters-new.jpg" },
	{ slug: "automatismos", title: "Accionamiento automático", description: "Mecanismos para manejar ventanas, persianas y cerramientos con mayor comodidad.", image: "premium-motorized-window-new.jpg" },
	{ slug: "puertas-panel", title: "Puertas de entrada", description: "Accesos que combinan presencia, aislamiento y opciones de acabado personalizadas.", image: "premium-panel-door-new.jpg" },
	{ slug: "mosquiteras", title: "Mosquiteras a medida", description: "Una barrera ligera frente a los insectos, adaptada a ventanas y puertas.", image: "premium-casement-window-new.jpg" },
] as const;

export const articles = [
	{ slug: "ventanas-alugom-valdemarin-madrid", title: "Una casa que se abre a la claridad", category: "Proyectos", image: "galeria-new-09.jpg", description: "Una intervención residencial donde los ventanales amplían las vistas y acercan el jardín a las estancias." },
	{ slug: "proyecto-cortizo-vivienda-luz-madrid", title: "Luz natural de estancia en estancia", category: "Proyectos", image: "proyecto-new-03.jpg", description: "Las hojas acristaladas crean una transición abierta entre el salón y la zona exterior." },
	{ slug: "gorase-distribuidor-oficial-replus-madrid", title: "Carpintería exterior pensada para cada casa", category: "Sistemas", image: "premium-casement-window-new.jpg", description: "Una mirada a distintas posibilidades de aluminio y a cómo escogerlas según cada espacio." },
	{ slug: "ventanas-aluminio-vs-pvc", title: "Aluminio y PVC: diferencias para valorar", category: "Consejos", image: "premium-sliding-door-new.jpg", description: "Revisamos apariencia, conservación y prestaciones para que compares ambas alternativas con criterio." },
	{ slug: "rotura-puente-termico", title: "Cómo funciona el aislamiento del perfil", category: "Aislamiento", image: "premium-casement-window-new.jpg", description: "La separación térmica del marco reduce el intercambio de temperatura entre el exterior y la estancia." },
	{ slug: "sistemas-cortizo-guia", title: "Claves para escoger una apertura", category: "Sistemas", image: "premium-sliding-door-new.jpg", description: "Un recorrido por distintas configuraciones y perfiles según el uso de cada espacio." },
	{ slug: "aislamiento-acustico-ventanas", title: "Ventanas y tranquilidad acústica", category: "Aislamiento", image: "premium-double-glazing-new.jpg", description: "El vidrio, el marco y un buen ajuste influyen en la entrada de ruido desde el exterior." },
	{ slug: "mantenimiento-ventanas-aluminio", title: "Cuidados sencillos para tus ventanas", category: "Consejos", image: "aluminum-blinds-new.jpg", description: "Rutinas básicas que ayudan a conservar limpios los perfiles y a mantener las hojas en buen estado." },
	{ slug: "ayudas-plan-renove-ventanas", title: "Renovar cerramientos: ayudas disponibles", category: "Actualidad", image: "hero-zero-draft-new.jpg", description: "Una orientación inicial sobre iniciativas de mejora energética que pueden incluir el cambio de ventanas." },
] as const;

export const projectGalleries: Record<string, string[]> = {
	"ventanas-alugom-valdemarin-madrid": Array.from({ length: 10 }, (_, index) => `galeria-new-${String(index + 1).padStart(2, "0")}.jpg`),
	"proyecto-cortizo-vivienda-luz-madrid": [
		"proyecto-new-01.jpg",
		"proyecto-new-02.jpg",
		"proyecto-new-03.jpg",
		"proyecto-new-04.jpg",
		"proyecto-new-05.jpg",
		"proyecto-new-06.jpg",
	],
};

export const faqs = [
	["Aperturas", "¿En qué se distinguen una hoja practicable y una corredera?", "La hoja practicable gira sobre bisagras y cierra por todo el perímetro. La corredera se desplaza en paralelo, liberando espacio junto a la ventana."],
	["Aperturas", "¿Cómo sé qué ventana encaja con mi casa?", "Influyen el tamaño del hueco, la orientación, el nivel de aislamiento buscado y el espacio disponible para abrir. Esos factores ayudan a acotar las opciones."],
	["Aislamiento", "¿Para qué sirve la rotura térmica del perfil?", "Incorpora un material aislante entre las caras interior y exterior del aluminio para limitar el intercambio de temperatura."],
	["Aislamiento", "¿Qué elementos ayudan a reducir el ruido?", "El conjunto del marco, el acristalamiento, los herrajes y el sellado influyen en el aislamiento acústico."],
	["Aislamiento", "¿Un vidrio con cámara mejora el confort?", "Una composición aislante puede ayudar a limitar pérdidas térmicas; el resultado depende del vidrio elegido y de las características del edificio."],
	["Montaje", "¿De qué depende la duración de la instalación?", "El tiempo varía según las unidades, su fabricación y las condiciones de la obra. La planificación concreta se revisa al preparar la propuesta."],
	["Montaje", "¿Se puede pedir una medición en casa?", "Puedes consultar la disponibilidad de una visita para medir los huecos y comentar las características del espacio."],
	["Montaje", "¿Siempre hay que hacer obra para cambiar las ventanas?", "A veces es posible trabajar sobre el hueco existente; la solución adecuada se determina al revisar cada caso."],
	["Conservación", "¿Cómo mantengo limpios los perfiles?", "Usa agua, jabón suave y un paño no abrasivo. Conviene mantener despejados los orificios de drenaje."],
	["Conservación", "¿Cómo cuidar los herrajes?", "Retirar el polvo y lubricar ligeramente las piezas móviles de forma periódica ayuda a que el mecanismo funcione con suavidad."],
	["Conservación", "¿Dónde puedo consultar las condiciones de garantía?", "La cobertura aplicable se especifica en la documentación del producto y en las condiciones de cada propuesta."],
	["Propuestas", "¿Pedir una propuesta tiene algún coste?", "Puedes plantear tu consulta sin compromiso. Si hace falta una visita o medición, sus condiciones se concretan al organizarla."],
	["Propuestas", "¿Qué datos conviene incluir en la consulta?", "Describe el tipo de ventana, cuántos huecos quieres revisar, sus medidas aproximadas y qué priorizas, como la luz, el diseño o el aislamiento."],
] as const;

export const heroImage = "/images/aluminio/hero-zero-draft-new.jpg";
export const image = (name: string) => `/images/aluminio/${name}`;
