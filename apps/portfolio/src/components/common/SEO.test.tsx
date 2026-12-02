// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { HelmetProvider } from "react-helmet-async";
import { afterEach, describe, expect, it } from "vitest";
import { Seo } from "./SEO";

function renderSeo(props: React.ComponentProps<typeof Seo>) {
	return render(
		<HelmetProvider>
			<Seo {...props} />
		</HelmetProvider>,
	);
}

describe("Seo", () => {
	afterEach(() => {
		cleanup();
		document.head.replaceChildren();
		document.title = "";
	});

	it("uses the portfolio title for Home and emits the core social metadata", async () => {
		renderSeo({
			title: "Home",
			description: "Descripción de inicio",
			url: "https://example.test/",
		});
		await waitFor(() =>
			expect(document.title).toBe(
				"Diseño Web para Autónomos y Pymes en Madrid y Rivas | ZeroCode",
			),
		);
		expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
			"content",
			"Descripción de inicio",
		);
		expect(document.querySelector('meta[property="og:type"]')).toHaveAttribute(
			"content",
			"website",
		);
		expect(document.querySelector('meta[name="twitter:card"]')).toHaveAttribute(
			"content",
			"summary_large_image",
		);
	});

	it("adds the brand suffix and normalizes canonical query, hash and trailing slash", async () => {
		renderSeo({
			title: "Servicios",
			description: "Texto",
			url: "https://example.test/servicios///?utm_source=test#contacto",
		});
		await waitFor(() => expect(document.title).toBe("Servicios | ZeroCode"));
		expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
			"href",
			"https://example.test/servicios",
		);
		expect(document.querySelector('meta[property="og:url"]')).toHaveAttribute(
			"content",
			"https://example.test/servicios",
		);
	});

	it("emits optional keywords, custom image and JSON-LD", async () => {
		const jsonLd = { "@type": "WebPage", name: "Aviso legal" };
		renderSeo({
			title: "Aviso legal | ZeroCode",
			description: "Aviso",
			keywords: "legal, privacidad",
			image: "https://example.test/legal.webp",
			jsonLd,
			url: "https://example.test/legal",
		});
		await waitFor(() => expect(document.title).toBe("Aviso legal | ZeroCode"));
		expect(document.querySelector('meta[name="keywords"]')).toHaveAttribute(
			"content",
			"legal, privacidad",
		);
		expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute(
			"content",
			"https://example.test/legal.webp",
		);
		expect(
			document.querySelector('script[type="application/ld+json"]'),
		).toHaveTextContent(JSON.stringify(jsonLd));
	});
});
