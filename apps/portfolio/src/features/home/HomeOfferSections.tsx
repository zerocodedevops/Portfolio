import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
	ArrowRight,
	Building2,
	ChevronRight,
	Cpu,
	Database,
	Plus,
	ShieldCheck,
	ShoppingCart,
	Smartphone,
	Workflow,
} from "lucide-react";
import { useState } from "react";

const processSteps = [
	{
		num: "1",
		title: "Hablamos de tu negocio",
		description: "Cuéntame qué necesitas y analizamos tu proyecto.",
	},
	{
		num: "2",
		title: "Diseñamos la solución",
		description: "Proponemos la mejor opción para ti.",
	},
	{
		num: "3",
		title: "Desarrollamos y ponemos en marcha",
		description: "Te acompañamos en todo el proceso.",
	},
];

const serviceCards = [
	{
		title: "Diseño y desarrollo web",
		description:
			"Webs modernas, rápidas y seguras, adaptadas a tus necesidades.",
		image: "/assets/redesign/service-web.webp",
		imageSrcSet:
			"/assets/redesign/service-web-w480.webp 480w, /assets/redesign/service-web-w960.webp 960w, /assets/redesign/service-web-w1376.webp 1376w",
		alt: "Diseño y desarrollo web profesional en portátil",
	},
	{
		title: "Aplicaciones y productos digitales",
		description: "Soluciones innovadoras que impulsan tu negocio.",
		image: "/assets/redesign/service-apps.webp",
		imageSrcSet:
			"/assets/redesign/service-apps-w480.webp 480w, /assets/redesign/service-apps-w960.webp 960w, /assets/redesign/service-apps-w1376.webp 1376w",
		alt: "Aplicaciones y productos digitales en múltiples pantallas",
	},
	{
		title: "Automatización e ingeniería tecnológica",
		description: "Optimiza procesos y gana eficiencia con tecnología.",
		image: "/assets/redesign/service-automation.webp",
		imageSrcSet:
			"/assets/redesign/service-automation-w480.webp 480w, /assets/redesign/service-automation-w960.webp 960w, /assets/redesign/service-automation-w1376.webp 1376w",
		alt: "Automatización e ingeniería tecnológica",
	},
];

const capabilities = [
	{ icon: Building2, label: "Webs corporativas" },
	{ icon: ShoppingCart, label: "Tiendas online" },
	{ icon: Smartphone, label: "Apps y aplicaciones web" },
	{ icon: Workflow, label: "Automatización de procesos" },
	{ icon: Database, label: "Integración de sistemas y APIs" },
	{ icon: ShieldCheck, label: "Consultoría tecnológica" },
];

const faqs = [
	{
		q: "¿Cómo es el proceso de trabajo?",
		a: "Trabajamos en tres pasos claros: primero hablamos de tu negocio y objetivos, después diseñamos la solución técnica adecuada y finalmente desarrollamos y ponemos en marcha el proyecto con acompañamiento directo.",
	},
	{
		q: "¿Cuál es el presupuesto?",
		a: "Nos adaptamos a tu presupuesto para que el precio no sea un problema. Tras un diagnóstico breve, preparamos una propuesta personalizada ajustada al alcance real de tu proyecto.",
	},
	{
		q: "¿Cuánto tardáis en entregar un proyecto?",
		a: "Para proyectos web ofrecemos una demo personalizada en 48 horas. El plazo de entrega final depende del alcance acordado, con hitos claros desde el primer día.",
	},
	{
		q: "¿Trabajáis de forma remota?",
		a: "Sí, colaboramos de forma directa, remota y online con autónomos y pymes de toda España.",
	},
	{
		q: "¿Qué tipo de soporte ofrecéis?",
		a: "Ofrecemos acompañamiento completo en la puesta en marcha, configuración de dominio y certificado SSL, y soporte técnico continuo según las necesidades de evolución del proyecto.",
	},
];

export function HomeProcessSections() {
	const prefersReducedMotion = useReducedMotion() ?? false;
	const reveal = prefersReducedMotion ? undefined : { opacity: 1, y: 0 };

	return (
		<section
			id="proceso"
			className="border-b border-[#E5DEC9] bg-[#F7F2E9] py-8 text-[#07182D] md:py-10"
		>
			<div className="container-custom">
				<motion.h2
					initial={false}
					whileInView={reveal}
					viewport={{ once: true, amount: 0.3 }}
					className="text-center text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-tight text-[#07182D]"
				>
					Un <span className="text-[#E50924]">proceso claro</span>, de principio
					a fin
				</motion.h2>

				<div className="mt-7 grid items-center gap-6 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
					{processSteps.map((step, index) => (
						<div key={step.num} className="contents">
							<motion.div
								initial={false}
								whileInView={reveal}
								viewport={{ once: true, amount: 0.2 }}
								transition={{ duration: 0.4, delay: index * 0.08 }}
								className="flex items-start gap-4"
							>
								<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E50924]/15 font-tech text-base font-bold text-[#E50924]">
									{step.num}
								</span>
								<div>
									<h3 className="text-base font-bold text-[#07182D]">
										{step.title}
									</h3>
									<p className="mt-1 text-sm leading-relaxed text-[#5C5B57]">
										{step.description}
									</p>
								</div>
							</motion.div>
							{index < processSteps.length - 1 && (
								<ChevronRight
									className="hidden h-5 w-5 text-[#07182D]/35 md:block"
									aria-hidden="true"
								/>
							)}
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export function HomeOfferSections() {
	const prefersReducedMotion = useReducedMotion() ?? false;
	const reveal = prefersReducedMotion ? undefined : { opacity: 1, y: 0 };

	return (
		<section
			id="servicio"
			className="border-b border-[#E5DEC9] bg-[#F7F2E9] py-8 text-[#07182D] md:py-10"
		>
			<div className="container-custom">
				<div className="grid gap-6 md:grid-cols-3">
					{serviceCards.map((card, index) => (
						<motion.article
							key={card.title}
							initial={false}
							whileInView={reveal}
							viewport={{ once: true, amount: 0.2 }}
							transition={{ duration: 0.45, delay: index * 0.08 }}
							className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#07182D] text-[#F7F2E9] shadow-lg transition-transform duration-300 hover:-translate-y-1"
						>
							<div className="aspect-16/10 w-full overflow-hidden bg-[#0B2340]">
								<img
									src={card.image}
									srcSet={card.imageSrcSet}
									sizes="(min-width: 768px) 33vw, 100vw"
									alt={card.alt}
									width={1376}
									height={768}
									className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
									loading="lazy"
									decoding="async"
								/>
							</div>
							<div className="flex flex-1 flex-col justify-between p-6">
								<div>
									<h3 className="border-l-2 border-[#E50924] pl-3 text-lg font-bold leading-snug text-white">
										{card.title}
									</h3>
									<p className="mt-3 text-sm leading-relaxed text-white/75">
										{card.description}
									</p>
								</div>
								<div className="mt-5">
									<a
										href="#contacto"
										className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFC629] transition-colors hover:text-white"
									>
										<span>Saber más</span>
										<ArrowRight className="h-4 w-4" aria-hidden="true" />
									</a>
								</div>
							</div>
						</motion.article>
					))}
				</div>
			</div>
		</section>
	);
}

export function HomePricingSection() {
	return (
		<section
			id="tarifas"
			className="relative flex items-center overflow-hidden border-b border-white/10 bg-[#07182D] py-10 text-[#F7F2E9] md:py-12"
		>
			<img
				src="/assets/redesign/tarifas-bg.webp"
				srcSet="/assets/redesign/tarifas-bg-w480.webp 480w, /assets/redesign/tarifas-bg-w960.webp 960w, /assets/redesign/tarifas-bg-w1920.webp 1920w, /assets/redesign/tarifas-bg-w3000.webp 3000w"
				sizes="100vw"
				alt=""
				aria-hidden="true"
				width={5348}
				height={768}
				className="pointer-events-none absolute inset-0 h-full w-full object-cover"
				loading="lazy"
				decoding="async"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[#07182D]/55"
			/>

			<div className="container-custom relative z-10">
				<div className="grid items-center gap-8 lg:grid-cols-12">
					<div className="hidden lg:col-span-3 lg:block" aria-hidden="true" />

					<div className="text-center lg:col-span-6">
						<h2 className="text-[clamp(1.35rem,2.2vw,1.95rem)] font-bold leading-snug text-white">
							<span className="block">
								Nos adaptamos a tu{" "}
								<span className="text-[#FFC629]">presupuesto</span>
							</span>{" "}
							<span className="block">
								para que el precio no sea un problema
							</span>
						</h2>
						<p className="mt-2 text-sm text-white/85">
							Demo personalizada en 48 h solo para proyectos web.
						</p>
					</div>

					<div className="flex justify-center lg:col-span-3 lg:justify-end lg:border-l lg:border-[#FFC629]/70 lg:pl-8">
						<a
							href="#contacto"
							className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#E50924] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FFC629] hover:text-[#07182D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
						>
							<span>Cuéntame qué necesitas</span>
							<ArrowRight className="h-4 w-4" aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>
		</section>
	);
}

export function HomeCapabilitiesSection() {
	return (
		<section
			id="capacidades"
			className="border-b border-[#E5DEC9] bg-[#F7F2E9] py-8 text-[#07182D] md:py-10"
		>
			<div className="container-custom">
				<h2 className="text-center text-[clamp(1.6rem,2.8vw,2.25rem)] font-bold tracking-tight text-[#07182D]">
					¿Qué <span className="text-[#E50924]">más</span> puedo hacer por ti?
				</h2>

				<div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-[#07182D]/15">
					{capabilities.map((cap) => {
						const Icon = cap.icon ?? Cpu;
						return (
							<div
								key={cap.label}
								className="flex flex-col items-center px-4 text-center"
							>
								<div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#07182D]/10 bg-white text-[#07182D] shadow-sm">
									<Icon className="h-5 w-5" aria-hidden="true" />
								</div>
								<p className="mt-3 text-sm font-semibold leading-snug text-[#07182D]">
									{cap.label}
								</p>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}

export function HomeFaqSection() {
	const prefersReducedMotion = useReducedMotion() ?? false;
	const [openIndex, setOpenIndex] = useState<number | null>(null);

	return (
		<section
			id="preguntas"
			className="border-b border-[#E5DEC9] bg-[#F7F2E9] py-16 text-[#07182D] md:py-20"
		>
			<div className="container-custom max-w-4xl">
				<h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-tight text-[#07182D]">
					<span className="text-[#E50924]">Preguntas</span> frecuentes
				</h2>

				<div className="mt-8 divide-y divide-[#07182D]/15 border-y border-[#07182D]/15">
					{faqs.map((faq, idx) => {
						const isOpen = openIndex === idx;
						return (
							<div key={faq.q}>
								<button
									type="button"
									aria-expanded={isOpen}
									onClick={() => setOpenIndex(isOpen ? null : idx)}
									className="flex w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-[#07182D] transition-colors hover:text-[#E50924]"
								>
									<span>{faq.q}</span>
									<Plus
										className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
											isOpen ? "rotate-45 text-[#E50924]" : "text-[#07182D]/60"
										}`}
										aria-hidden="true"
									/>
								</button>
								<AnimatePresence initial={false}>
									{isOpen && (
										<motion.div
										initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
											animate={{ height: "auto", opacity: 1 }}
										exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
										transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
											className="overflow-hidden"
										>
											<p className="pb-4 text-sm leading-relaxed text-[#5C5B57]">
												{faq.a}
											</p>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
