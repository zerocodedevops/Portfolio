import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Menu, Phone, Search, X } from "lucide-react";
import { Seo } from "@/components/common/SEO";
import { articles, basePath, demoEmail, demoPhone, demoPhoneLink, demoWhatsApp, faqs, heroImage, image, products, projectGalleries, systems } from "./aluminioData";
import "./aluminio.css";

const site = (path = "") => `${basePath}${path ? `/${path}` : ""}`;

function Header() {
	const [mobile, setMobile] = useState(false);
	const [menu, setMenu] = useState("");
	const location = useLocation();
	const isHome = location.pathname.replace(/\/$/, "") === basePath;
	const [scrolled, setScrolled] = useState(false);
	useEffect(() => {
		if (!isHome) { setScrolled(false); return; }
		const updateScrollState = () => setScrolled(window.scrollY > 68);
		updateScrollState();
		window.addEventListener("scroll", updateScrollState, { passive: true });
		return () => window.removeEventListener("scroll", updateScrollState);
	}, [isHome]);
	return <>
		<div className={`gorase-top${isHome ? " is-home" : ""}`}><div><span>DISEÑO Y CERRAMIENTOS EN ALUMINIO</span><span className="gorase-contact-shortcuts"><a href={`tel:${demoPhoneLink}`}><Phone size={13} /> {demoPhone}</a><a href={demoWhatsApp} target="_blank" rel="noreferrer">WhatsApp</a></span></div></div>
	<header className={`gorase-header${isHome ? " is-home" : ""}${isHome && scrolled ? " is-scrolled" : ""}`}><nav className="gorase-nav" aria-label="Navegación principal">
		<Link to={site()} className="gorase-brand" aria-label="Zero Draft, portada"><img src={image(isHome && !scrolled ? "zero-draft-light.svg" : "zero-draft.svg")} alt="Zero Draft" /></Link>
		<div className="gorase-links">
			<Link to={site()}>Inicio</Link>
			<div className="gorase-menu-wrap"><button aria-expanded={menu === "systems"} onClick={() => setMenu(menu === "systems" ? "" : "systems")}>Sistemas <ChevronDown size={14}/></button>{menu === "systems" && <div className="gorase-dropdown">{systems.map((item) => <Link key={item.slug} to={site(`sistemas/${item.slug}`)} onClick={() => setMenu("")}>{item.title}</Link>)}</div>}</div>
			<div className="gorase-menu-wrap"><button aria-expanded={menu === "products"} onClick={() => setMenu(menu === "products" ? "" : "products")}>Productos <ChevronDown size={14}/></button>{menu === "products" && <div className="gorase-dropdown">{products.map((item) => <Link key={item.slug} to={site(`productos/${item.slug}`)} onClick={() => setMenu("")}>{item.title}</Link>)}</div>}</div>
			<Link to={site("blog")}>Ideas</Link><Link to={site("preguntas-frecuentes")}>Ayuda</Link>
		</div>
		<Link className="gorase-cta gorase-nav-cta" to={site("contacto")}>Pedir una propuesta <ArrowUpRight size={16}/></Link>
		<button className="gorase-mobile-toggle" aria-label={mobile ? "Cerrar menú" : "Abrir menú"} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? <X/> : <Menu/>}</button>
	</nav>{mobile && <div className="gorase-mobile-menu">{[["Inicio",""], ...systems.map((x) => [x.title,`sistemas/${x.slug}`]), ...products.map((x) => [x.title,`productos/${x.slug}`]), ["Ideas","blog"], ["Ayuda","preguntas-frecuentes"], ["Contacto","contacto"]].map(([label, path]) => <Link key={path || "inicio"} to={site(path)} onClick={() => setMobile(false)}>{label}</Link>)}</div>}</header>
	</>;
}

function Footer() {
	return <footer className="gorase-footer"><div className="gorase-footer-main"><div className="gorase-footer-about"><img src={image("zero-draft.svg")} alt="Zero Draft"/><p>Diseñamos soluciones en aluminio para acompañar la vida de cada espacio.</p><a href="https://www.instagram.com/zerocode_devops" target="_blank" rel="noreferrer">Síguenos en Instagram <ArrowUpRight size={14}/></a></div><div><h3>Explora</h3><Link to={site()}>Portada</Link><Link to={site("sistemas/abatibles")}>Aperturas</Link><Link to={site("productos/acristalamientos")}>Complementos</Link><Link to={site("blog")}>Ideas</Link><Link to={site("contacto")}>Contacto</Link></div><div><h3>Soluciones</h3>{systems.slice(0,4).map((item)=><Link key={item.slug} to={site(`sistemas/${item.slug}`)}>{item.title}</Link>)}</div><div><h3>Hablemos</h3><a href={`tel:${demoPhoneLink}`}>{demoPhone}</a><a href={demoWhatsApp} target="_blank" rel="noreferrer">Abrir WhatsApp</a><a href={`mailto:${demoEmail}`}>{demoEmail}</a><p>Cuéntanos qué necesitas</p><p>Atención personalizada</p></div></div><div className="gorase-footer-bottom"><span>© 2026 Zero Draft · Todos los derechos reservados</span><span><Link to={site("politica-de-privacidad")}>Privacidad</Link><Link to={site("aviso-legal")}>Aviso legal</Link></span></div></footer>;
}

function ContactForm({ compact = false }: { compact?: boolean }) {
	const [sent, setSent] = useState(false);
	function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSent(true); }
	return <form className={`gorase-form ${compact ? "is-compact" : ""}`} onSubmit={submit}>
		<div className="gorase-form-grid"><label>Tu nombre<input name="name" placeholder="Escribe tu nombre" autoComplete="name" required /></label><label>Teléfono de contacto<input name="phone" type="tel" placeholder="Indica un teléfono" autoComplete="tel" required /></label><label>Correo electrónico<input name="email" type="email" placeholder="nombre@correo.com" autoComplete="email" required /></label><label>{compact ? "Qué quieres renovar" : "Cuéntanos sobre la obra"}<textarea name="message" placeholder={compact ? "Describe brevemente la idea" : "¿Qué necesitas para tu espacio?"} rows={compact ? 3 : 4} required /></label></div>
		<label className="gorase-consent"><input type="checkbox" required /> Confirmo que he leído la <Link to={site("politica-de-privacidad")}>información de privacidad</Link>.</label>
		<button className="gorase-cta" type="submit">{sent ? <>Consulta lista <Check size={17}/></> : <>Preparar consulta <ArrowUpRight size={17}/></>}</button>{sent && <p className="gorase-success" role="status">Gracias por completar el formulario. En esta demo, tus datos no salen del navegador ni se guardan.</p>}
	</form>;
}

function HomePage() {
	const [slide, setSlide] = useState(0);
	const highlightImages = ["premium-casement-window-new.jpg", "premium-sliding-door-new.jpg", "premium-lift-slide-door-new.jpg"];
	return <>
		<section className="gorase-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(18,30,31,.70),rgba(18,30,31,.24) 58%,rgba(18,30,31,.06)),url("${heroImage}")` }}><div className="gorase-hero-content"><p className="gorase-eyebrow">CARPINTERÍA DE ALUMINIO PARA TU ESPACIO</p><h1>Aluminio con intención</h1><p className="gorase-hero-copy">Ventanas, puertas y cerramientos que acompañan tu forma de vivir. Líneas cuidadas, opciones a medida y orientación desde el primer paso.</p><div className="gorase-actions"><Link className="gorase-cta" to={site("contacto")}>Cuéntanos tu proyecto <ArrowUpRight size={17}/></Link><Link className="gorase-text-link" to={site("sistemas/abatibles")}>Ver opciones de apertura <ArrowRight size={16}/></Link></div></div><div className="gorase-stats"><div><strong>A medida</strong><small>Diseño adaptado a ti</small></div><div><strong>Detalles</strong><small>Acabados para cada ambiente</small></div><div><strong>Bienestar</strong><small>Confort para tu hogar</small></div></div><a className="gorase-scroll" href="#compromiso"><ArrowDown size={15}/> Conoce nuestra propuesta</a></section>
		<section id="compromiso" className="gorase-section gorase-intro"><div className="gorase-section-heading"><p className="gorase-eyebrow">UNA FORMA DE TRABAJAR</p><h2>Ideas claras,<br/>espacios mejores</h2></div><div className="gorase-intro-copy"><p>El punto de partida es entender cómo usas cada estancia. A partir de ahí, valoramos aperturas, perfiles y acabados para dar forma a una propuesta coherente.</p><div className="gorase-benefits"><article><span>01</span><div><h3>Elección acompañada</h3><p>Revisamos contigo las alternativas que mejor encajan en cada hueco.</p></div></article><article><span>02</span><div><h3>Acabados con sentido</h3><p>Combinamos perfiles, vidrios y tonos de acuerdo con el uso y el estilo del espacio.</p></div></article><article><span>03</span><div><h3>Trabajo organizado</h3><p>Definimos contigo los pasos necesarios para dar forma a la renovación.</p></div></article><article><span>04</span><div><h3>De la idea al montaje</h3><p>Te orientamos en la selección y en la puesta en obra de cada elemento.</p></div></article></div></div></section>
		<section className="gorase-project-band"><img src={image("galeria-new-09.jpg")} alt="Vivienda contemporánea con grandes ventanales de aluminio"/><div><p className="gorase-eyebrow">UNA CASA ABIERTA A LA LUZ</p><h2>El exterior<br/>también en casa</h2><p>Las hojas acristaladas amplían las vistas y hacen más fluida la relación entre el salón y el jardín.</p><Link className="gorase-text-link" to={site("blog/ventanas-alugom-valdemarin-madrid")}>Explorar la idea <ArrowRight size={16}/></Link></div></section>
		<section className="gorase-section gorase-profile"><div className="gorase-profile-photo"><img src={image("premium-casement-window-new.jpg")} alt="Detalle de una ventana de aluminio de altas prestaciones"/><span>CORTIZO · SERIE COR 80 HO</span></div><div><p className="gorase-eyebrow">UN DETALLE, MUCHAS POSIBILIDADES</p><h2>Una ventana<br/>a tu medida</h2><p>Perfiles de líneas serenas y opciones de apertura para el uso diario. La configuración se puede plantear teniendo en cuenta el hueco, la luz y el aislamiento que buscas.</p><Link className="gorase-outline" to={site("sistemas/abatibles")}>Ver sistemas disponibles <ArrowUpRight size={16}/></Link></div></section>
		<section className="gorase-vision"><div className="gorase-vision-image"><img src={image(highlightImages[slide])} alt="Cerramiento de aluminio con paños acristalados de gran formato"/><div className="gorase-slider-controls"><button aria-label="Ver imagen previa" onClick={() => setSlide((slide + 2) % 3)}><ArrowLeft/></button><span>0{slide + 1} <i>/ 03</i></span><button aria-label="Ver imagen siguiente" onClick={() => setSlide((slide + 1) % 3)}><ArrowRight/></button></div></div><div className="gorase-vision-copy"><p className="gorase-eyebrow">LÍNEAS ESBELTAS · MÁS CLARIDAD</p><h2>COR VISION<br/>PLUS</h2><p>Una corredera de perfiles discretos que facilita el paso y deja que la luz ocupe un lugar protagonista.</p><ul><li>Perfil con separación térmica</li><li>Marcos estilizados para ampliar la vista</li><li>Apertura deslizante de manejo cómodo</li></ul><Link className="gorase-text-link" to={site("sistemas/correderas")}>Conocer esta apertura <ArrowRight size={16}/></Link></div></section>
		<section className="gorase-section gorase-categories"><div className="gorase-section-title"><div><p className="gorase-eyebrow">FORMAS DE ABRIR Y CERRAR</p><h2>Encuentra tu sistema</h2></div><Link className="gorase-text-link" to={site("sistemas/abatibles")}>Explorar aperturas <ArrowRight size={16}/></Link></div><div className="gorase-system-grid">{systems.map((item,index)=><Link to={site(`sistemas/${item.slug}`)} className="gorase-system-card" key={item.slug}><span className="gorase-index">0{index+1}</span><div><p>{item.eyebrow}</p><h3>{item.title}</h3><span>Ver detalles <ArrowUpRight size={14}/></span></div></Link>)}</div></section>
		<section className="gorase-products"><div className="gorase-section-title"><div><p className="gorase-eyebrow">LOS ÚLTIMOS DETALLES</p><h2>Elementos que completan</h2></div><p>Vidrio, sombra y automatización: distintas opciones para dar forma al conjunto.</p></div><div className="gorase-product-grid">{products.map((item,index)=><Link key={item.slug} to={site(`productos/${item.slug}`)}><img src={image(item.image)} alt={item.title}/><div><span>0{index+1}</span><h3>{item.title}</h3><ArrowUpRight size={17}/></div></Link>)}</div></section>
		<section className="gorase-contact-strip"><div><p className="gorase-eyebrow">EMPECEMOS POR TU IDEA</p><h2>¿Qué espacio quieres renovar?</h2><p>Cuéntanos qué te gustaría mejorar y vemos qué opciones pueden encajar.</p></div><Link className="gorase-cta" to={site("contacto")}>Hablar de mi proyecto <ArrowUpRight size={17}/></Link></section>
	</>;
}

function PageHero({ eyebrow, title, description, imageName = "premium-sliding-door-new.jpg" }: { eyebrow: string; title: string; description: string; imageName?: string }) {
	return <section className="gorase-page-hero" style={{backgroundImage:`linear-gradient(90deg,rgba(20,31,31,.78),rgba(20,31,31,.33)),url("${image(imageName)}")`}}><div><p className="gorase-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p><div className="gorase-breadcrumb"><Link to={site()}>Inicio</Link><span>/</span><span>{title}</span></div></div></section>;
}

function ListingPage({ type }: { type: "sistemas" | "productos" }) {
	const list = type === "sistemas" ? systems : products;
	return <><PageHero eyebrow={type === "sistemas" ? "OPCIONES DE APERTURA" : "DETALLES Y COMPLEMENTOS"} title={type === "sistemas" ? "Sistemas para cada hueco" : "Completa tu cerramiento"} description="Explora distintas configuraciones y encuentra las características que encajan con tu espacio." imageName={type === "sistemas" ? "premium-casement-window-new.jpg" : "premium-double-glazing-new.jpg"}/><section className="gorase-section gorase-listing">{list.map((item,index)=><Link className="gorase-list-row" to={site(`${type}/${item.slug}`)} key={item.slug}><span>0{index+1}</span><div><p className="gorase-eyebrow">{type === "sistemas" && "eyebrow" in item ? item.eyebrow : "ALTERNATIVAS PARA TU OBRA"}</p><h2>{item.title}</h2><p>{item.description}</p></div><ArrowUpRight/></Link>)}</section><Callout/></>;
}

function CategoryPage({ slug, type }: { slug: string; type: "sistemas" | "productos" }) {
	const system = type === "sistemas" ? systems.find((entry) => entry.slug === slug) : undefined;
	const product = type === "productos" ? products.find((entry) => entry.slug === slug) : undefined;
	if (!system && !product) return <NotFound/>;
	const systemImages: Record<string, string> = { abatibles: "premium-casement-window-new.jpg", correderas: "premium-sliding-door-new.jpg", elevables: "premium-lift-slide-door-new.jpg", "muro-cortina": "premium-curtain-wall-new.jpg", mallorquinas: "premium-shutters-new.jpg" };
	const title = system?.title ?? product!.title;
	const description = system?.description ?? product!.description;
	return <><PageHero eyebrow={system?.eyebrow ?? "DETALLES PARA TU PROYECTO"} title={title} description={description} imageName={system ? systemImages[system.slug] : product!.image}/><section className="gorase-section gorase-category-detail"><div><p className="gorase-eyebrow">{system ? "APERTURA · LUZ · CONFORT" : "OPCIONES Y ACABADOS"}</p><h2>El equilibrio para<br/>cada estancia</h2><p>Comparamos contigo el aspecto, el uso y el aislamiento que necesitas para ayudarte a elegir. Cada configuración se puede ajustar a las características del hueco.</p><Link className="gorase-cta" to={site("contacto")}>Consultar alternativas <ArrowUpRight size={16}/></Link></div>{system ? <div className="gorase-catalog"><p className="gorase-eyebrow">MODELOS DE REFERENCIA</p>{system.products.map((name,index)=><article key={name}><span>0{index+1}</span><div><small>{index % 3 === 0 ? "CORTIZO" : index % 3 === 1 ? "ALUGOM" : "EXLABESA"}</small><h3>{name}</h3></div><ArrowUpRight size={16}/></article>)}</div> : <div className="gorase-detail-photo"><img src={image(product!.image)} alt={product!.title}/></div>}</section><Callout/></>;
}

function ContactPage() {
	return <><PageHero eyebrow="CUÉNTANOS TU IDEA" title="Demos forma a tu proyecto" description="Descríbenos el espacio que quieres mejorar y las prestaciones que buscas." imageName="premium-panel-door-new.jpg"/><section className="gorase-section gorase-contact-page"><div className="gorase-contact-info"><p className="gorase-eyebrow">CANALES DE CONTACTO</p><h2>Estamos para<br/>escucharte</h2><dl><div><dt>Llámanos</dt><dd><a href={`tel:${demoPhoneLink}`}>{demoPhone}</a></dd></div><div><dt>Mensaje</dt><dd><a href={demoWhatsApp} target="_blank" rel="noreferrer">Continuar por WhatsApp</a></dd></div><div><dt>Correo</dt><dd><a href={`mailto:${demoEmail}`}>{demoEmail}</a></dd></div></dl></div><div className="gorase-contact-form"><h2>Describe lo que necesitas</h2><p>Déjanos los detalles principales para preparar una primera orientación.</p><ContactForm/></div></section></>;
}

function ProjectGallery({ photos, title }: { photos: string[]; title: string }) {
	const [active, setActive] = useState(0);
	const step = (direction: number) => setActive((current) => (current + direction + photos.length) % photos.length);
	return <section className="gorase-gallery" aria-label={`Galería del proyecto ${title}`}><img src={image(photos[active])} alt={`${title}, fotografía ${active + 1} de ${photos.length}`} /><div className="gorase-gallery-bar"><span>{String(active + 1).padStart(2, "0")} <i>/ {String(photos.length).padStart(2, "0")}</i></span><div><button onClick={() => step(-1)} aria-label="Fotografía anterior"><ArrowLeft/></button><button onClick={() => step(1)} aria-label="Fotografía siguiente"><ArrowRight/></button></div></div><div className="gorase-gallery-thumbs">{photos.map((photo,index)=><button key={photo} aria-label={`Ver fotografía ${index+1}`} aria-current={index===active} onClick={()=>setActive(index)}><img src={image(photo)} alt="" loading="lazy"/></button>)}</div></section>;
}

function BlogPage({ slug }: { slug?: string }) {
	const [category, setCategory] = useState("Todos los temas");
	const article = articles.find((item) => item.slug === slug);
	const photos = slug ? projectGalleries[slug] : undefined;
	if (slug && article) return <><PageHero eyebrow={article.category} title={article.title} description={article.description} imageName={article.image}/>{photos && <ProjectGallery photos={photos} title={article.title}/>}<article className="gorase-article"><p className="gorase-eyebrow">ZERO DRAFT · {article.category.toUpperCase()}</p><h2>Una solución que nace del espacio</h2><p>{article.description} Antes de elegir un sistema, conviene observar cómo entra la luz, qué recorrido se hace por la estancia y qué relación se quiere crear con el exterior.</p><h2>Detalles que hacen conjunto</h2><p>La apertura, el vidrio y el acabado se valoran en relación con el uso diario. Así se puede plantear una solución de aluminio que encaje con el ambiente y las prioridades de cada hogar.</p><Link className="gorase-text-link" to={site("contacto")}>Cuéntanos qué quieres cambiar <ArrowRight size={16}/></Link><h3>Más ideas para descubrir</h3><div className="gorase-related">{articles.filter((x)=>x.slug!==slug).slice(0,2).map((item)=><Link to={site(`blog/${item.slug}`)} key={item.slug}>{item.title}<ArrowUpRight/></Link>)}</div></article></>;
	const groups = ["Todos los temas", ...Array.from(new Set(articles.map((item)=>item.category)))];
	const visible = articles.filter((item)=>category === "Todos los temas" || item.category === category);
	return <><PageHero eyebrow="LECTURAS Y PROYECTOS" title="Ideas para vivir mejor" description="Referencias, materiales y consejos para pensar tus ventanas y cerramientos." imageName="premium-lift-slide-door-new.jpg"/><section className="gorase-section gorase-blog-list"><div className="gorase-filter" aria-label="Filtrar artículos">{groups.map((item)=><button className={category===item?"active":""} key={item} onClick={()=>setCategory(item)}>{item}</button>)}</div><div className="gorase-article-grid">{visible.map((item)=><Link className="gorase-article-card" key={item.slug} to={site(`blog/${item.slug}`)}><img src={image(item.image)} alt=""/><div><p className="gorase-eyebrow">{item.category}</p><h2>{item.title}</h2><p>{item.description}</p><span>Descubrir <ArrowRight size={15}/></span></div></Link>)}</div></section></>;
}

function FaqPage() {
	const [query, setQuery] = useState("");
	const [open, setOpen] = useState<number | null>(0);
	const visible = useMemo(()=>faqs.map((item,index)=>({item,index})).filter(({item})=>item.join(" ").toLowerCase().includes(query.toLowerCase())),[query]);
	return <><PageHero eyebrow="ORIENTACIÓN PRÁCTICA" title="Dudas habituales" description="Respuestas para ayudarte a comparar aperturas, materiales y opciones de instalación." imageName="premium-double-glazing-new.jpg"/><section className="gorase-section gorase-faq"><label className="gorase-search"><Search/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Escribe una palabra o tema" aria-label="Buscar entre las respuestas"/></label>{visible.map(({item,index})=><article className="gorase-faq-item" key={item[1]}><p>{item[0]}</p><button aria-expanded={open===index} onClick={()=>setOpen(open===index?null:index)}><span>{item[1]}</span><ChevronDown/></button>{open===index&&<div className="gorase-answer">{item[2]}</div>}</article>)}</section></>;
}

function LegalPage({ privacy }: { privacy: boolean }) {
	return <><PageHero eyebrow="DETALLES DEL SITIO" title={privacy ? "Privacidad" : "Aviso legal"} description="Información sobre esta página y el uso de sus formularios."/><article className="gorase-article"><h2>{privacy ? "Tratamiento de datos" : "Datos de contacto"}</h2><p>Zero Draft · Demo web de carpintería de aluminio · admin@zerocode-devops.com · +34 912 622 712.</p><p><a href={demoWhatsApp}>Escribir por WhatsApp: +34 912 622 712</a></p><h2>{privacy ? "Consultas desde el formulario" : "Uso de esta demo"}</h2><p>Esta versión de muestra se ejecuta en local: el formulario no transmite ni almacena los datos introducidos. Antes de publicar una web definitiva, habrá que incorporar la información legal del titular y explicar el tratamiento real de las consultas.</p></article></>;
}

function Callout() { return <section className="gorase-contact-strip"><div><p className="gorase-eyebrow">PENSEMOS TU RENOVACIÓN</p><h2>¿Por dónde empezamos?</h2><p>Cuéntanos qué te gustaría cambiar y valoramos las opciones contigo.</p></div><Link className="gorase-cta" to={site("contacto")}>Plantear mi consulta <ArrowUpRight size={17}/></Link></section>; }
function NotFound() { return <section className="gorase-not-found"><p className="gorase-eyebrow">ZERO DRAFT</p><h1>Esta dirección no está disponible</h1><Link className="gorase-cta" to={site()}>Ir a la portada <ArrowLeft size={17}/></Link></section>; }

export default function AluminioDemo() {
	const location = useLocation();
	const path = location.pathname.replace(`${basePath}/`, "").replace(`${basePath}`, "").replace(/\/$/, "");
	const parts = path.split("/").filter(Boolean);
	let content;
	let title = "Zero Draft | Ventanas y soluciones de aluminio";
	if (!path) content = <HomePage/>;
	else if (path === "sistemas" || path === "productos") content = <ListingPage type={path as "sistemas"|"productos"}/>;
	else if (parts[0] === "sistemas" || parts[0] === "productos") content = <CategoryPage type={parts[0] as "sistemas"|"productos"} slug={parts[1] ?? ""}/>;
	else if (path === "contacto") content = <ContactPage/>;
	else if (path === "blog") content = <BlogPage/>;
	else if (parts[0] === "blog") content = <BlogPage slug={parts[1]}/>;
	else if (path === "preguntas-frecuentes") content = <FaqPage/>;
	else if (path === "politica-de-privacidad" || path === "privacidad") content = <LegalPage privacy/>;
	else if (path === "aviso-legal") content = <LegalPage privacy={false}/>;
	else content = <NotFound/>;
	if (path) title = `${parts[parts.length - 1]?.replaceAll("-", " ").replace(/\b\w/g,(c)=>c.toUpperCase())} | Zero Draft`;
	return <div className={`gorase-demo${path ? "" : " is-home"}`}><Seo title={title} description="Ventanas, puertas y cerramientos de aluminio que se adaptan a cada espacio."/><Header/><main>{content}</main><Footer/></div>;
}
