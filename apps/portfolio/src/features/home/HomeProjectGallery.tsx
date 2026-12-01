import { ArrowRight, Biohazard, Box, Clock, Gem, Home, Palette, Shield, ShoppingCart } from "lucide-react";

const demoProjects = [
	{
		name: "Zero Plague",
		href: "/proyectos/zero-breakdown",
		icon: Biohazard,
		gradient: "from-[#0E402D] via-[#0B2E22] to-[#071F17]",
	},
	{
		name: "Zero Atelier",
		href: "/proyectos/zero-chaos",
		icon: Palette,
		gradient: "from-[#3F1651] via-[#2B103A] to-[#1A0926]",
	},
	{
		name: "NeighNet",
		href: "/proyectos/zerodelay",
		icon: Home,
		gradient: "from-[#0B3B66] via-[#082A4A] to-[#051B31]",
	},
	{
		name: "ZeroDelay",
		href: "/proyectos/zerodelay",
		icon: Clock,
		gradient: "from-[#1A2942] via-[#121E33] to-[#0B1322]",
	},
	{
		name: "ZeroChaos",
		href: "/proyectos/zero-chaos",
		icon: Box,
		gradient: "from-[#6E2C0E] via-[#4A1C08] to-[#2E1104]",
	},
	{
		name: "ZeroShop",
		href: "/proyectos/zeroshop",
		icon: ShoppingCart,
		gradient: "from-[#185225] via-[#103819] to-[#09220F]",
	},
	{
		name: "ZeroRisk",
		href: "/proyectos/zero-breakdown",
		icon: Shield,
		gradient: "from-[#0E2F5C] via-[#092042] to-[#06142B]",
	},
	{
		name: "ZeroVanity",
		href: "/proyectos/zerovanity",
		icon: Gem,
		gradient: "from-[#6B0F3A] via-[#4A0A28] to-[#2D0518]",
	},
];

export function HomeProjectGallery() {
	return (
		<section
			id="projects"
			className="border-b border-[#E5DEC9] bg-[#F7F2E9] py-16 text-[#07182D] md:py-20"
		>
			<div className="container-custom">
				<h2 className="text-center text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-tight text-[#07182D]">
					<span className="text-[#E50924]">Proyectos</span> y demostraciones
				</h2>

				<div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12">
					{/* Columna izquierda: Caso real J.Barranco */}
					<article className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-xl border border-[#07182D]/15 bg-[#07182D] text-white shadow-lg lg:col-span-5">
						<img
							src="/assets/projects/thumbnails/project-jbarranco-gallery.webp"
							alt="J.Barranco — Caso real en producción"
							className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
							loading="lazy"
							decoding="async"
						/>
						<div
							aria-hidden="true"
							className="absolute inset-0 bg-gradient-to-t from-[#07182D] via-[#07182D]/65 to-transparent"
						/>
						<div className="relative z-10 p-6 sm:p-8">
							<h3 className="text-2xl font-bold text-white">J.Barranco</h3>
							<p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-white/85">
								Un ERP completo para la gestión de tu empresa.
							</p>
							<div className="mt-5">
								<a
									href="https://jbarrancolimpieza.com"
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#E50924] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#FFC629] hover:text-[#07182D]"
								>
									<span>Ver caso real</span>
									<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
								</a>
							</div>
						</div>
					</article>

					{/* Columna derecha: 8 demostraciones en cuadrícula 2x4 con idéntica jerarquía */}
					<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
						{demoProjects.map((demo) => {
							const Icon = demo.icon;
							return (
								<a
									key={demo.name}
									href={demo.href}
									className={`group flex items-center justify-center gap-3 rounded-lg bg-gradient-to-r ${demo.gradient} px-5 py-5 text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:ring-2 hover:ring-[#FFC629]/60`}
								>
									<Icon
										className="h-6 w-6 shrink-0 text-white/90 transition-transform duration-200 group-hover:scale-110"
										aria-hidden="true"
									/>
									<span className="text-lg font-semibold tracking-tight text-white">
										{demo.name}
									</span>
								</a>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}
