// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BlogPost from "./BlogPost";

const { route } = vi.hoisted(() => ({ route: { id: "6" } }));

vi.mock("react-router-dom", async () => {
	const React = await import("react");
	return {
		useParams: () => ({ id: route.id }),
		Link: ({
			to,
			children,
			className,
		}: {
			to: string;
			children: React.ReactNode;
			className?: string;
		}) => React.createElement("a", { href: to, className }, children),
	};
});
vi.mock("@/components/layout", () => ({
	Layout: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="layout">{children}</div>
	),
}));
vi.mock("@/components/common/SEO", () => ({
	Seo: ({ title, description }: { title: string; description: string }) => (
		<div data-testid="seo" data-title={title} data-description={description} />
	),
}));
vi.mock("@/data/articles", () => ({
	articles: [
		{
			id: 6,
			title: "Guía de negocio local",
			excerpt: "Consejos para negocios locales.",
			date: "Mar 2026",
			readTime: "5 min",
			category: "Negocio Local",
			type: "business",
			image: "/business.webp",
			icon: () => <span aria-hidden="true">Icono</span>,
			content:
				'<p>Contenido seguro</p><script>window.compromised=true</script><a href="javascript:alert(1)">Enlace</a>',
		},
		{
			id: 1,
			title: "Artículo técnico",
			excerpt: "Reflexión de ingeniería.",
			date: "Ene 2026",
			readTime: "7 min",
			category: "Tecnología",
			type: "tech",
			image: "/tech.webp",
			icon: () => <span aria-hidden="true">Icono</span>,
			content: "<p>Contenido técnico</p>",
		},
	],
}));

describe("BlogPost", () => {
	beforeEach(() => {
		route.id = "6";
		window.scrollTo = vi.fn();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("renders the business article, business CTAs and sanitized content", () => {
		const { container } = render(<BlogPost />);
		expect(
			screen.getByRole("heading", { level: 1, name: "Guía de negocio local" }),
		).toBeInTheDocument();
		expect(screen.getByText("Contenido seguro")).toBeInTheDocument();
		expect(container.querySelector("script")).toBeNull();
		expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
		expect(
			screen.getByRole("link", { name: "Volver a inicio" }),
		).toHaveAttribute("href", "/");
		expect(
			screen.getAllByRole("link", {
				name: /Hablemos de tu proyecto|Solicita presupuesto/,
			})[0],
		).toHaveAttribute("href", "/#contacto");
		expect(screen.getByTestId("seo")).toHaveAttribute(
			"data-title",
			"Guía de negocio local | ZeroCode Blog",
		);
		expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
	});

	it("uses the technical navigation and CTA destinations for tech articles", () => {
		route.id = "1";
		render(<BlogPost />);
		expect(
			screen.getByRole("heading", { level: 1, name: "Artículo técnico" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: "Volver a Laboratorio técnico" }),
		).toHaveAttribute("href", "/tech");
		expect(
			screen.getByRole("link", { name: "Hablemos de tu proyecto" }),
		).toHaveAttribute("href", "/disenador-web-freelance-madrid");
		expect(
			screen.getByRole("link", { name: /Solicita presupuesto/ }),
		).toHaveAttribute("href", "/disenador-web-freelance-madrid");
		fireEvent.click(screen.getByRole("button", { name: "Volver arriba" }));
		expect(window.scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: "smooth",
		});
		expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
	});

	it("shows the not-found page for an unknown article ID", () => {
		route.id = "999";
		render(<BlogPost />);
		expect(
			screen.getByRole("heading", { level: 1, name: "Artículo no encontrado" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: "Volver a inicio" }),
		).toHaveAttribute("href", "/");
		expect(screen.queryByTestId("seo")).not.toBeInTheDocument();
		expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
	});
});
