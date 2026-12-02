import { ArrowUpRight, ShieldCheck } from "lucide-react";

const productionProjects = [
	{
		name: "J.Barranco · Web comercial",
		description: "Web pública para servicios de limpieza profesional.",
		status: "CASO REAL · WEB PÚBLICA",
		href: "https://jbarrancolimpieza.com",
		image: "/assets/projects/thumbnails/project-jbarranco-gallery.webp",
		imageWidth: 1254,
		imageHeight: 974,
		alt: "Vista de la web comercial de J.Barranco",
		external: true,
	},
	{
		name: "J.Barranco · ERP de gestión",
		description: "Entorno de demostración con datos simulados y acceso por perfiles.",
		status: "CASO REAL · DEMO AISLADA",
		href: "/proyectos/jbarranco",
		image: "/assets/projects/thumbnails/project-jbarranco-erp-gallery.webp",
		imageWidth: 1200,
		imageHeight: 960,
		alt: "Vista del ERP de gestión de J.Barranco",
		external: false,
	},
] as const;

const demoProjects = [
	{
		name: "Zero Chaos",
		sector: "Reformas integrales",
		description: "Prototipo web para presentar servicios de reforma.",
		href: "/proyectos/zero-chaos",
		image: "/assets/projects/thumbnails/project-zerochaos-gallery.webp",
		imageWidth: 1254,
		imageHeight: 994,
	},
	{
		name: "Zero Delay",
		sector: "Mudanzas",
		description: "Demostración web de servicios y solicitud de presupuesto.",
		href: "/proyectos/zerodelay",
		image: "/assets/projects/thumbnails/project-zerodelay-gallery.webp",
		imageWidth: 1254,
		imageHeight: 964,
	},
	{
		name: "Zero Shop",
		sector: "Catálogo interactivo",
		description: "Catálogo filtrable con búsqueda y flujo de compra simulado.",
		href: "/proyectos/zeroshop",
		image: "/assets/projects/thumbnails/project-zeroshop-gallery.webp",
		imageWidth: 800,
		imageHeight: 630,
	},
	{
		name: "Zero Vanity",
		sector: "Peluquería y estética",
		description: "Demo local con recorrido de reserva y pago simulado.",
		href: "/proyectos/zerovanity",
		image: "/assets/projects/thumbnails/project-zerovanity-gallery.webp",
		imageWidth: 1254,
		imageHeight: 984,
	},
	{
		name: "Zero Breakdown",
		sector: "Fontanería · Electricidad · Clima",
		description: "Concepto web para servicios de asistencia técnica.",
		href: "/proyectos/zero-breakdown",
		image: "/assets/projects/thumbnails/project-zero-breakdown-gallery.webp",
		imageWidth: 1254,
		imageHeight: 974,
	},
	{
		name: "Zero Risk",
		sector: "Prevención de riesgos laborales",
		description: "Concepto web para prevención y seguridad laboral.",
		href: "/proyectos/zerorisk.html",
		image: "/assets/projects/thumbnails/project-zerorisk-gallery.webp",
		imageWidth: 1254,
		imageHeight: 974,
	},
	{
		name: "Zero Atelier",
		sector: "Enmarcación y conservación",
		description: "Prototipo para un taller de enmarcación artesanal.",
		href: "/proyectos/zeroatelier.html",
		image: "/assets/projects/thumbnails/project-zeroatelier-gallery.webp",
		imageWidth: 800,
		imageHeight: 580,
	},
	{
		name: "Zero Plague",
		sector: "Sanidad ambiental y bioseguridad",
		description: "Concepto web para control de plagas y bioseguridad.",
		href: "/proyectos/zeroplague/index.html",
		image: "/assets/projects/thumbnails/project-zeroplague-gallery.webp",
		imageWidth: 1200,
		imageHeight: 960,
	},
	{
		name: "NeighNet",
		sector: "Comunidades de propietarios",
		description: "Plataforma demostrativa para gestión de comunidades.",
		href: "/proyectos/neighnet",
		image: "/assets/projects/thumbnails/project-neighnet-gallery.webp",
		imageWidth: 1200,
		imageHeight: 960,
	},
] as const;

function getResponsiveImageSrcSet(src: string, maxWidth: number) {
	const widths = [...new Set([480, 960, maxWidth].filter((width) => width <= maxWidth))].sort(
		(a, b) => a - b,
	);
	const basePath = src.replace(/\.(?:webp|jpe?g)$/i, "");

	return widths
		.map((width) => `${basePath}-w${width}.webp ${width}w`)
		.join(", ");
}

export function HomeProjectGallery() {
	return (
		<section
			id="projects"
			className="overflow-hidden border-b border-[#E5DEC9] bg-[#F7F2E9] py-16 text-[#07182D] md:py-20"
		>
			<div className="container-custom">
				<div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-[#07182D]/15 pb-6 md:mb-12">
					<div>
						<p className="font-tech mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#765000]">
							05 / TRABAJO REAL Y DEMOSTRACIONES
						</p>
						<h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-tight text-[#07182D]">
							<span className="text-[#E50924]">Proyectos</span> y demostraciones
						</h2>
					</div>
					<span className="h-1 w-20 rounded-full bg-gradient-to-r from-[#E50924] via-[#FFC629] to-[#E50924]" aria-hidden="true" />
				</div>

				<div className="mb-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
					{productionProjects.map((project) => (
						<article
							key={project.name}
							className="group overflow-hidden rounded-xl border border-[#07182D]/15 bg-[#07182D] text-white shadow-lg shadow-[#07182D]/10 transition-transform duration-300 hover:-translate-y-1"
						>
							<div className="relative aspect-[16/8.5] overflow-hidden border-b-4 border-[#E50924] bg-[#0B2340] after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-[#FFC629] after:content-['']">
								<img
									src={project.image}
									srcSet={getResponsiveImageSrcSet(project.image, project.imageWidth)}
									sizes="(min-width: 1024px) 50vw, 100vw"
									alt={project.alt}
									width={project.imageWidth}
									height={project.imageHeight}
									className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
									loading="lazy"
									decoding="async"
								/>
								<span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#07182D]/90 px-3 py-1.5 font-tech text-[10px] font-semibold tracking-wider text-[#FFC629]">
									<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
									{project.status}
								</span>
							</div>
							<div className="grid min-h-[176px] grid-rows-[3.5rem_1fr_auto] gap-2 p-5 sm:min-h-[184px] sm:p-6">
								<h3 className="text-xl font-bold leading-7 tracking-tight">{project.name}</h3>
								<p className="text-sm leading-relaxed text-white/75">{project.description}</p>
								<a
									href={project.href}
									{...(project.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
									className="inline-flex min-h-11 w-36 items-center justify-center gap-2 rounded-md bg-[#E50924] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#FFC629] hover:text-[#07182D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
								>
									<span>{project.external ? "Visitar web" : "Explorar demo"}</span>
									<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
								</a>
							</div>
						</article>
					))}
				</div>

				<div className="mb-5 flex items-center gap-3">
					<span className="h-5 w-1 rounded-full bg-[#E50924]" aria-hidden="true" />
					<h3 className="font-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#07182D]/75">
						Conceptos y demos sectoriales · Datos simulados
					</h3>
				</div>

				<div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
					{demoProjects.map((project, index) => (
						<a
							key={project.name}
							href={project.href}
							className="group overflow-hidden rounded-xl border border-[#07182D]/15 bg-white shadow-md shadow-[#07182D]/8 transition-transform duration-300 hover:-translate-y-1 hover:border-[#E50924]/45 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E50924]"
						>
							<div className="relative aspect-[16/10] overflow-hidden bg-[#07182D]">
								<img
									src={project.image}
									srcSet={getResponsiveImageSrcSet(project.image, project.imageWidth)}
									sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
									alt={`Vista previa de ${project.name}`}
									width={project.imageWidth}
									height={project.imageHeight}
									className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
									loading={index < 3 ? "eager" : "lazy"}
									decoding="async"
								/>
								<span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#E50924] via-[#FFC629] to-[#E50924]" aria-hidden="true" />
							</div>
							<div className="flex min-h-28 items-start justify-between gap-3 p-4">
								<div>
									<h4 className="text-lg font-bold text-[#07182D]">{project.name}</h4>
									<p className="mt-0.5 font-tech text-[10px] font-semibold uppercase tracking-wider text-[#765000]">{project.sector}</p>
									<p className="mt-2 text-sm leading-relaxed text-[#07182D]/75">{project.description}</p>
								</div>
								<ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#E50924] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
							</div>
						</a>
					))}
				</div>
			</div>
		</section>
	);
}
