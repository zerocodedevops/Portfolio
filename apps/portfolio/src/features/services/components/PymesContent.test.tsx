// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PymesContent from "./PymesContent";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));

describe("PymesContent", () => {
	const onCtaClick = vi.fn();
	beforeEach(() => {
		navigate.mockReset();
		onCtaClick.mockReset();
		globalThis.scrollTo = vi.fn();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("renders the benefits, service features, both price plans and their included items", async () => {
		render(<PymesContent handleCtaClick={onCtaClick} />);
		for (const title of [
			"Visibilidad 24/7",
			"Autoridad de Marca",
			"Diseño Responsive",
			"SEO Local Madrid",
		]) {
			expect(
				await screen.findByRole("heading", { name: title }),
			).toBeInTheDocument();
		}
		for (const title of ["Web Esencial", "Web Profesional"]) {
			expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
		}
		expect(screen.getByText("700€")).toBeInTheDocument();
		expect(screen.getByText("1.400€")).toBeInTheDocument();
		expect(screen.getByText("Más Popular")).toBeInTheDocument();
		expect(
			screen.getByText("Botón directo a WhatsApp / Llamada"),
		).toBeInTheDocument();
		expect(
			screen.getByText("Cambios y actualizaciones incluidas (1 año)"),
		).toBeInTheDocument();
	});

	it("loads the FAQ and Madrid sidebar and displays their questions, stats and locations", async () => {
		render(<PymesContent handleCtaClick={onCtaClick} />);
		expect(
			await screen.findByRole("heading", {
				name: "Preguntas frecuentes (FAQ)",
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { name: /Cuánto cuesta contratar/ }),
		).toBeInTheDocument();
		expect(
			await screen.findByRole("heading", {
				name: /Por qué es importante una buena web/,
			}),
		).toBeInTheDocument();
		expect(screen.getByText("88%")).toBeInTheDocument();
		expect(screen.getByText("53%")).toBeInTheDocument();
		for (const city of [
			"Madrid Capital",
			"Rivas Vaciamadrid",
			"Coslada",
			"San Fernando",
			"Arganda del Rey",
			"Pozuelo y Aravaca",
			"Majadahonda",
			"Las Rozas",
		]) {
			expect(screen.getByText(city)).toBeInTheDocument();
		}
	});

	it("routes to full pricing and scrolls to projects when those actions are chosen", async () => {
		const { container } = render(<PymesContent handleCtaClick={onCtaClick} />);
		const scrollTarget = document.createElement("section");
		scrollTarget.id = "projects";
		scrollTarget.scrollIntoView = vi.fn();
		document.body.append(scrollTarget);
		fireEvent.click(
			screen.getByRole("button", {
				name: "Ver detalles completos de planes y servicios",
			}),
		);
		expect(navigate).toHaveBeenCalledWith("/precios-paginas-web");
		expect(globalThis.scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: "smooth",
		});
		fireEvent.click(
			screen.getByRole("button", { name: "Ver más proyectos reales" }),
		);
		expect(scrollTarget.scrollIntoView).toHaveBeenCalledWith({
			behavior: "smooth",
		});

		scrollTarget.remove();
		fireEvent.click(
			screen.getByRole("button", { name: "Ver más proyectos reales" }),
		);
		expect(navigate).toHaveBeenLastCalledWith("/portfolio#projects");
		expect(container.querySelector("aside")).toBeInTheDocument();
	});

	it("sends every visible quote CTA through the supplied callback", () => {
		render(<PymesContent handleCtaClick={onCtaClick} />);
		const ctas = screen.getAllByRole("button", {
			name: "Solicita presupuesto gratis",
		});
		expect(ctas.length).toBeGreaterThanOrEqual(4);
		for (const cta of ctas) fireEvent.click(cta);
		expect(onCtaClick).toHaveBeenCalledTimes(ctas.length);
	});
});
