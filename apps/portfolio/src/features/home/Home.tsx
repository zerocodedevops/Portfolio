import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Seo } from "@/components/common/SEO";
import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/sections/Hero";
import { ScrollJourneyOverlay } from "@/components/ui/ScrollJourneyOverlay";

const AboutSection = lazy(() =>
	import("@/components/sections/AboutSection").then((m) => ({
		default: m.AboutSection,
	})),
);
const HomeProcessSections = lazy(() =>
	import("./HomeOfferSections").then((m) => ({
		default: m.HomeProcessSections,
	})),
);
const HomeOfferSections = lazy(() =>
	import("./HomeOfferSections").then((m) => ({
		default: m.HomeOfferSections,
	})),
);
const HomePricingSection = lazy(() =>
	import("./HomeOfferSections").then((m) => ({
		default: m.HomePricingSection,
	})),
);
const HomeCapabilitiesSection = lazy(() =>
	import("./HomeOfferSections").then((m) => ({
		default: m.HomeCapabilitiesSection,
	})),
);
const HomeFaqSection = lazy(() =>
	import("./HomeOfferSections").then((m) => ({
		default: m.HomeFaqSection,
	})),
);
const HomeProjectGallery = lazy(() =>
	import("./HomeProjectGallery").then((m) => ({
		default: m.HomeProjectGallery,
	})),
);

const Contact = lazy(() =>
	import("@/components/sections/Contact").then((m) => ({ default: m.Contact })),
);

function DeferredHomeSection({
	id,
	active,
	className,
	children,
}: {
	readonly id: string;
	readonly active: boolean;
	readonly className: string;
	readonly children: ReactNode;
}) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [shouldLoad, setShouldLoad] = useState(active);

	useEffect(() => {
		if (active) setShouldLoad(true);
	}, [active]);

	useEffect(() => {
		const container = containerRef.current;
		if (!container || shouldLoad) return;
		if (typeof IntersectionObserver === "undefined") {
			setShouldLoad(true);
			return;
		}

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					setShouldLoad(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "300px 0px" },
		);
		observer.observe(container);
		return () => observer.disconnect();
	}, [shouldLoad]);

	return (
		<div ref={containerRef} className={className} data-deferred-section={id}>
			{shouldLoad ? <Suspense fallback={null}>{children}</Suspense> : null}
		</div>
	);
}

export default function Home() {
	const { hash } = useLocation();

	useEffect(() => {
		if (!hash) return;
		let attempts = 0;
		let timeout: ReturnType<typeof setTimeout>;
		const scrollToHashTarget = () => {
			const target = globalThis.document.querySelector(hash);
			if (target) {
				const reduceMotion = globalThis.matchMedia?.(
					"(prefers-reduced-motion: reduce)",
				).matches;
				target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
				return;
			}
			if (attempts < 120) {
				attempts += 1;
				timeout = globalThis.setTimeout(scrollToHashTarget, 50);
			}
		};
		timeout = globalThis.setTimeout(scrollToHashTarget, 150);
		return () => globalThis.clearTimeout(timeout);
	}, [hash]);

	return (
		<Layout>
			<Seo
				title="Diseño Web para Autónomos y Pymes en Madrid y Rivas | ZeroCode"
				description="Diseño web a medida para autónomos y pymes en Madrid, Rivas y toda España. Pide tu demo personalizada en 48 horas sin compromiso. Nos adaptamos a tu presupuesto."
				jsonLd={{
					"@context": "https://schema.org",
					"@graph": [
						{
							"@type": ["ProfessionalService", "LocalBusiness"],
							"@id": "https://zerocode-devops.com/#localbusiness",
							name: "ZeroCode DevOps - Diseño Web Autónomos y Pymes",
							url: "https://zerocode-devops.com/",
							email: "admin@zerocode-devops.com",
							telephone: "+34912622712",
							logo: "https://zerocode-devops.com/logo-zerocode.webp",
							image: "https://zerocode-devops.com/og-image.webp",
							priceRange: "€€",
							founder: {
								"@type": "Person",
								name: "David G.",
								jobTitle: "Diseñador y Desarrollador Web Freelance",
								url: "https://zerocode-devops.com/#sobre-mi",
							},
							address: {
								"@type": "PostalAddress",
								addressLocality: "Rivas-Vaciamadrid",
								addressRegion: "Madrid",
								postalCode: "28522",
								addressCountry: "ES",
							},
							geo: {
								"@type": "GeoCoordinates",
								latitude: 40.3524,
								longitude: -3.5358,
							},
							areaServed: [
								{ "@type": "City", name: "Rivas-Vaciamadrid" },
								{ "@type": "AdministrativeArea", name: "Comunidad de Madrid" },
								{ "@type": "Country", name: "España" },
							],
							hasOfferCatalog: {
								"@type": "OfferCatalog",
								name: "Servicios de Diseño Web",
								itemListElement: [
									{
										"@type": "Offer",
										itemOffered: {
											"@type": "Service",
											name: "Demo personalizada de página web en 48 horas sin compromiso",
											description:
												"Propuesta visual previa adaptada a tu negocio y presupuesto antes de decidir.",
										},
									},
								],
							},
						},
					],
				}}
			/>
			<ScrollJourneyOverlay />
			<main>
				<Hero />
				<Suspense fallback={null}>
					<HomeProcessSections />
				</Suspense>
				<Suspense fallback={null}>
					<HomeOfferSections />
				</Suspense>
				<Suspense fallback={null}>
					<HomePricingSection />
				</Suspense>
				<Suspense fallback={null}>
					<HomeCapabilitiesSection />
				</Suspense>
				<DeferredHomeSection
					id="sobre-mi"
					active={hash === "#sobre-mi"}
					className="min-h-[28rem] md:min-h-[29rem]"
				>
					<AboutSection />
				</DeferredHomeSection>
				<DeferredHomeSection
					id="projects"
					active={hash === "#projects"}
					className="min-h-[290rem] md:min-h-[135rem]"
				>
					<HomeProjectGallery />
				</DeferredHomeSection>
				<Suspense fallback={null}>
					<HomeFaqSection />
				</Suspense>
				<DeferredHomeSection
					id="contacto"
					active={hash === "#contacto"}
					className="min-h-[51rem] md:min-h-[26rem]"
				>
					<Contact />
				</DeferredHomeSection>
			</main>
		</Layout>
	);
}
