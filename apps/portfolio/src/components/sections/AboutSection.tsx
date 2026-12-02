import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function AboutSection() {
	const prefersReducedMotion = useReducedMotion() ?? false;

	return (
		<section
			id="sobre-mi"
			className="relative flex min-h-[380px] items-center overflow-hidden border-b border-white/10 bg-[#07182D] py-14 text-[#F7F2E9] md:min-h-[440px] md:py-20"
		>
			<img
				src="/assets/redesign/sobre-mi-bg.webp"
				srcSet="/assets/redesign/sobre-mi-bg-w480.webp 480w, /assets/redesign/sobre-mi-bg-w960.webp 960w, /assets/redesign/sobre-mi-bg-w1855.webp 1855w"
				sizes="100vw"
				alt=""
				aria-hidden="true"
				width={1855}
				height={570}
				className="pointer-events-none absolute inset-0 h-full w-full object-contain object-left"
				loading="lazy"
				decoding="async"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#07182D]/45 via-55% to-[#07182D]/85"
			/>

			<div className="container-custom relative z-10">
				<div className="grid items-center lg:grid-cols-12">
					<div className="hidden lg:col-span-7 lg:block" aria-hidden="true" />
					<div className="space-y-4 lg:col-span-5">
						<p className="font-tech text-xs font-medium uppercase tracking-widest text-white/80">
							Sobre mí
						</p>
						<h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold leading-[1.08] tracking-tight text-[#FFC629]">
							David G.
						</h2>
						<p className="max-w-[54ch] text-base leading-relaxed text-white/90 md:text-lg">
							Desarrollo soluciones tecnológicas con pasión, combinando
							experiencia y compromiso para ayudarte a hacer crecer tu proyecto.
						</p>
						<p className="max-w-[54ch] text-base leading-relaxed text-white/80">
							Colaboración directa, de forma remota y online en toda España.
						</p>
						<div className="pt-2">
							<motion.a
								href="#contacto"
								whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
								whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
								className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#E50924] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FFC629] hover:text-[#07182D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
							>
								<span>Conoce más sobre mí</span>
								<ArrowRight className="h-4 w-4" aria-hidden="true" />
							</motion.a>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
