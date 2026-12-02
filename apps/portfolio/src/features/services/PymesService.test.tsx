// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PymesService from "./PymesService";

const { route, media, variant, navigate } = vi.hoisted(() => ({
	route: { hash: "" },
	media: { desktop: false },
	variant: { value: "A" },
	navigate: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
	useLocation: () => ({ hash: route.hash }),
	useNavigate: () => navigate,
}));
vi.mock("@/hooks/useABTest", () => ({ useABTest: () => variant.value }));
vi.mock("@/hooks/useMediaQuery", () => ({
	useMediaQuery: () => media.desktop,
}));
vi.mock("@/components/common/SEO", () => ({
	Seo: ({ title }: { title: string }) => (
		<div data-testid="seo" data-title={title} />
	),
}));
vi.mock("@/components/layout", () => ({
	Layout: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="layout">{children}</div>
	),
}));
vi.mock("@/components/sections/Contact", () => ({
	Contact: () => <section id="contact" data-testid="contact" />,
}));
vi.mock("@/components/sections/Blog", () => ({
	Blog: ({ type }: { type: string }) => (
		<div data-testid="blog" data-type={type} />
	),
}));
vi.mock("./components/PymesHeroDesktop", () => ({
	default: ({ heroVariant }: { heroVariant: string }) => (
		<h1 data-testid="desktop-hero">Desktop {heroVariant}</h1>
	),
}));
vi.mock("./components/PymesContent", () => ({
	default: ({ handleCtaClick }: { handleCtaClick: () => void }) => (
		<div data-testid="pymes-content">
			<button type="button" onClick={handleCtaClick}>
				Contenido: presupuesto
			</button>
		</div>
	),
}));

describe("PymesService", () => {
	beforeEach(() => {
		route.hash = "";
		media.desktop = false;
		variant.value = "A";
		navigate.mockReset();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it("renders the mobile A/B hero, metadata and the integrated service content", () => {
		const { rerender } = render(<PymesService />);
		expect(
			screen.getByRole("heading", {
				name: /El diseñador web para pymes en Madrid/,
			}),
		).toBeInTheDocument();
		expect(screen.getByTestId("seo")).toHaveAttribute(
			"data-title",
			"Desarrollo Web Pymes Madrid | Páginas Web Autónomos",
		);
		expect(screen.getByTestId("pymes-content")).toBeInTheDocument();
		expect(screen.getByTestId("contact")).toBeInTheDocument();
		expect(screen.getByTestId("blog")).toHaveAttribute("data-type", "business");

		variant.value = "B";
		rerender(<PymesService />);
		expect(
			screen.getByRole("heading", {
				name: /Más clientes locales con una web rápida y optimizada/,
			}),
		).toBeInTheDocument();
	});

	it("uses the desktop hero when the media query matches", () => {
		media.desktop = true;
		variant.value = "B";
		render(<PymesService />);
		expect(screen.getByTestId("desktop-hero")).toHaveTextContent("Desktop B");
		expect(
			screen.queryByRole("heading", { name: /El diseñador web/ }),
		).not.toBeInTheDocument();
	});

	it("scrolls to contact and projects when present, otherwise navigates to their routes", () => {
		const { container } = render(<PymesService />);
		const contact = container.querySelector("#contact")!;
		contact.scrollIntoView = vi.fn();
		const projects = document.createElement("div");
		projects.id = "projects";
		projects.scrollIntoView = vi.fn();
		document.body.append(projects);

		fireEvent.click(
			screen.getByRole("button", { name: "Solicita presupuesto gratis" }),
		);
		fireEvent.click(screen.getByRole("button", { name: "Ver proyectos" }));
		expect(contact.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
		expect(projects.scrollIntoView).toHaveBeenCalledWith({
			behavior: "smooth",
		});

		contact.remove();
		projects.remove();
		fireEvent.click(
			screen.getByRole("button", { name: "Solicita presupuesto gratis" }),
		);
		fireEvent.click(screen.getByRole("button", { name: "Ver proyectos" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Contenido: presupuesto" }),
		);
		expect(navigate).toHaveBeenNthCalledWith(1, "/#contacto");
		expect(navigate).toHaveBeenNthCalledWith(2, "/portfolio#projects");
		expect(navigate).toHaveBeenNthCalledWith(3, "/#contacto");
	});

	it("scrolls to a hash target on the next frame and cancels a pending frame on route change", () => {
		route.hash = "#faq";
		const frame = vi
			.spyOn(window, "requestAnimationFrame")
			.mockImplementation((callback) => {
				callback(0);
				return 21;
			});
		const cancel = vi
			.spyOn(window, "cancelAnimationFrame")
			.mockImplementation(() => {});
		const target = document.createElement("section");
		target.id = "faq";
		target.scrollIntoView = vi.fn();
		vi.spyOn(document, "querySelector").mockReturnValue(target);
		const { rerender } = render(<PymesService />);
		expect(frame).toHaveBeenCalledTimes(1);
		expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
		route.hash = "#other";
		rerender(<PymesService />);
		expect(cancel).toHaveBeenCalledWith(21);
	});
});
