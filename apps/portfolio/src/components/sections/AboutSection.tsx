import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ShimmerButton } from "@/components/ui/ShimmerButton";

export function AboutSection() {
	const prefersReducedMotion = useReducedMotion() ?? false;

	return (
		<section
			id="sobre-mi"
			className="relative w-full overflow-hidden border-b border-white/10 bg-[#07182D] py-14 text-[#F7F2E9] md:min-h-[520px] md:py-16 xl:flex xl:aspect-[3.27] xl:items-center xl:py-20"
		>
			<div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 md:block">
				<img
					src="/assets/redesign/sobre-mi-bg.webp"
					alt="David G. en su espacio de trabajo de ZeroCode DevOps"
					width={1855}
					height={567}
					className="h-full w-full object-cover object-left"
					loading="lazy"
					decoding="async"
				/>
				<div className="absolute inset-y-0 right-0 w-[40%] bg-gradient-to-r from-transparent to-[#07182D]" aria-hidden="true" />
			</div>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-y-[8%] left-[48.5%] z-10 hidden w-[3px] bg-[#FFC629] md:block"
			/>
			<div className="relative z-20 mx-auto w-full px-5 md:px-10 xl:px-0">
				<div className="relative z-10 grid items-center gap-8 md:grid-cols-12 md:gap-0">
					<div className="relative left-1/2 aspect-[1.3] w-screen -translate-x-1/2 overflow-hidden md:hidden">
						<img
							src="/assets/redesign/sobre-mi-bg.webp"
							alt="David G. en el espacio de trabajo de ZeroCode DevOps"
							width={1855}
							height={567}
							className="absolute inset-0 h-full w-full object-cover object-left"
							loading="lazy"
							decoding="async"
						/>
						<div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-r from-transparent to-[#07182D]" aria-hidden="true" />
					</div>
					<div className="hidden md:block md:col-span-6 xl:col-span-6" aria-hidden="true" />
					<div className="space-y-4 md:col-span-6 md:pl-[clamp(3.5rem,7.2vw,8.5rem)] xl:col-span-6 xl:col-start-7 xl:pr-[10vw]">
						<p className="font-tech text-xs font-medium uppercase tracking-widest text-white/80">
							Sobre mí
						</p>
						<h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold leading-[1.08] tracking-tight text-[#FFC629] xl:text-[3.75rem]">
							David G.
						</h2>
						<p className="max-w-[54ch] text-base leading-relaxed text-white/90 md:text-lg xl:max-w-[60ch] xl:text-xl">
							Desarrollo soluciones tecnológicas con pasión, combinando
							experiencia y compromiso para ayudarte a hacer crecer tu proyecto.
						</p>
						<p className="max-w-[54ch] text-base leading-relaxed text-white/80 md:text-lg xl:max-w-[60ch] xl:text-xl">
							Colaboración directa, de forma remota y online en toda España.
						</p>
						<div className="pt-2">
							<motion.div
								className="inline-block"
								whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
								whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
							>
								<ShimmerButton
									href="#contacto"
									shimmerColor="#FFC629"
									shimmerSize="0.12em"
									background="#E50924"
									borderRadius="0.375rem"
									className="min-h-14 px-10 py-3 text-base font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
								>
									<span>Conoce más sobre mí</span>
									<ArrowRight className="h-4 w-4" aria-hidden="true" />
								</ShimmerButton>
							</motion.div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
