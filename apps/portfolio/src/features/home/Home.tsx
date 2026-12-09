import { lazy, Suspense, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { Seo } from "@/components/common/SEO";
import { Layout } from "@/components/layout/Layout";
import { AboutSection } from "@/components/sections/AboutSection";
import { Hero } from "@/components/sections/Hero";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { ScrollJourneyOverlay } from "@/components/ui/ScrollJourneyOverlay";
import {
	HomeCapabilitiesSection,
	HomeFaqSection,
	HomeOfferSections,
	HomePricingSection,
	HomeProcessSections,
} from "./HomeOfferSections";
import { HomeProjectGallery } from "./HomeProjectGallery";

const Contact = lazy(() =>
	import("@/components/sections/Contact").then((m) => ({ default: m.Contact })),
);
const LusionFluidCanvas = lazy(() =>
	import("@/components/ui/LusionFluidCanvas").then((m) => ({
		default: m.LusionFluidCanvas,
	})),
);

export default function Home() {
	const { hash } = useLocation();

	useLayoutEffect(() => {
		const origin = window.history.state?.zeroCodeDemoOrigin;
		if (origin) {
			const card = document.getElementById(`demo-${origin.id}`);
			if (window.innerWidth === origin.viewportWidth && window.innerHeight === origin.viewportHeight) {
				window.scrollTo({ top: origin.scrollY, behavior: "instant" });
			} else {
				card?.scrollIntoView({ block: "center", behavior: "instant" });
			}
			const link = card?.matches("a") ? card : card?.querySelector("[data-demo-entry]");
			if (link instanceof HTMLElement) link.focus({ preventScroll: true });
			return;
		}
		const target = hash && document.getElementById(hash.slice(1));
		if (target) target.scrollIntoView({ behavior: "instant" });
		else window.scrollTo({ top: 0, behavior: "instant" });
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
			<CustomCursor />
			<ScrollJourneyOverlay />
			<Suspense fallback={null}>
				<LusionFluidCanvas />
			</Suspense>
			<main data-portfolio-home>
				<Hero />
				<HomeProcessSections />
				<HomeOfferSections />
				<HomePricingSection />
				<HomeCapabilitiesSection />
				<AboutSection />
				<HomeProjectGallery />
				<HomeFaqSection />
				<Suspense fallback={null}>
					<Contact />
				</Suspense>
			</main>
		</Layout>
	);
}
