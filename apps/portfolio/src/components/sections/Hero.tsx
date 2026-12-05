import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Magnetic } from "@/components/ui/Magnetic";

export function Hero() {
	const prefersReducedMotion = useReducedMotion() ?? false;

	return (
		<section
			id="home"
			className="relative overflow-hidden border-b border-white/10 bg-[#07182D] pt-24 pb-16 text-[#F7F2E9] md:pt-28 md:pb-20 lg:flex lg:min-h-[600px] lg:items-center"
		>
			{/* Imagen de fondo WebP con mapa luminoso de España y ondas patrióticas */}
			<picture className="contents">
				<source
					media="(max-width: 640px)"
					srcSet="/assets/redesign/hero-spain-bg-w480.webp"
				/>
				<img
					src="/assets/redesign/hero-spain-bg.webp"
					srcSet="/assets/redesign/hero-spain-bg-w480.webp 480w, /assets/redesign/hero-spain-bg-w960.webp 960w, /assets/redesign/hero-spain-bg-w1920.webp 1920w, /assets/redesign/hero-spain-bg-w3168.webp 3168w"
					sizes="100vw"
					alt=""
					aria-hidden="true"
					width={3168}
					height={1344}
					className="pointer-events-none absolute inset-x-0 top-16 h-52 w-full object-contain object-center sm:h-64 lg:inset-0 lg:h-full lg:object-cover lg:object-right"
					fetchPriority="high"
				/>
			</picture>
			{/* Velo de contraste: vertical en móvil para integrar el mapa arriba, horizontal en escritorio */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#07182D]/70 via-45% to-[#07182D] lg:bg-gradient-to-r lg:from-[#07182D]/90 lg:via-[#07182D]/55 lg:to-transparent"
			/>

			<div className="container-custom relative z-10 pt-44 sm:pt-56 lg:pt-0">
				<motion.div
					initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
					className="grid items-center gap-10 lg:grid-cols-12"
				>
					<div className="space-y-6 lg:col-span-7">
						<motion.h1
							initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.05 }}
							className="max-w-[16ch] text-[clamp(2.35rem,4.6vw,4.1rem)] font-bold leading-[1.03] tracking-tight text-white"
						>
							Tecnología digital hecha con{" "}
							<span className="text-[#FFC629]">criterio.</span>
						</motion.h1>

						<p className="max-w-[48ch] text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
							Soluciones a medida para autónomos y pymes, en toda España. Diseño
							y desarrollo web, aplicaciones digitales y automatización
							tecnológica.
						</p>

						<div className="flex flex-wrap items-center gap-3 pt-2">
							<Magnetic>
								<a
									href="#contacto"
									className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#E50924] px-6 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-[#FFC629] hover:text-[#07182D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
								>
									<span>Cuéntame qué necesitas</span>
									<ArrowUpRight
										className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
										strokeWidth={1.75}
										aria-hidden="true"
									/>
								</a>
							</Magnetic>
							<Magnetic>
								<a
									href="https://wa.me/34912622712"
									target="_blank"
									rel="noopener noreferrer"
									className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#FFC629]/50 bg-[#0B2340]/80 px-6 text-xs font-medium uppercase tracking-widest text-[#FFC629] transition-colors hover:border-[#FFC629] hover:bg-[#FFC629] hover:text-[#07182D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
								>
									<span>Hablar por WhatsApp</span>
									<ArrowDownRight
										className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
										strokeWidth={1.5}
										aria-hidden="true"
									/>
								</a>
							</Magnetic>
						</div>
					</div>
				</motion.div>
			</div>
		</section>
	);
}
