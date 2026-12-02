// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
	HomeCapabilitiesSection,
	HomeFaqSection,
	HomeOfferSections,
	HomePricingSection,
	HomeProcessSections,
} from "./HomeOfferSections";

beforeAll(() => {
	globalThis.IntersectionObserver = class IntersectionObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	} as unknown as typeof IntersectionObserver;
});

afterEach(() => {
	cleanup();
});

describe("HomeOfferSections", () => {
	it("renders all three service cards with their links to contact", () => {
		render(<HomeOfferSections />);

		expect(screen.getByRole("heading", { name: "Diseño y desarrollo web" })).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Aplicaciones y productos digitales" })).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Automatización e ingeniería tecnológica" })).toBeInTheDocument();

		const links = screen.getAllByRole("link", { name: /Saber más/ });
		expect(links).toHaveLength(3);
		for (const link of links) {
			expect(link).toHaveAttribute("href", "#contacto");
		}
	});

	it("renders all three process stages in their intended order", () => {
		render(<HomeProcessSections />);

		const headings = screen.getAllByRole("heading", { level: 3 }).map((el) => el.textContent);
		expect(headings).toEqual([
			"Hablamos de tu negocio",
			"Diseñamos la solución",
			"Desarrollamos y ponemos en marcha",
		]);
	});

	it("renders the panoramic pricing banner with exact commercial copy and CTA", () => {
		render(<HomePricingSection />);

		expect(
			screen.getByRole("heading", {
				name: /Nos adaptamos a tu presupuesto para que el precio no sea un problema/i,
			}),
		).toBeVisible();
		expect(screen.getByText("Demo personalizada en 48 h solo para proyectos web.")).toBeVisible();
		expect(screen.getByRole("link", { name: /Cuéntame qué necesitas/ })).toHaveAttribute("href", "#contacto");
	});

	it("renders all six capability categories", () => {
		render(<HomeCapabilitiesSection />);

		for (const label of [
			"Webs corporativas",
			"Tiendas online",
			"Apps y aplicaciones web",
			"Automatización de procesos",
			"Integración de sistemas y APIs",
			"Consultoría tecnológica",
		]) {
			expect(screen.getByText(label)).toBeVisible();
		}
	});

	it("keeps one FAQ answer open and supports close, switch and reopen", () => {
		render(<HomeFaqSection />);

		const first = screen.getByRole("button", { name: /¿Cómo es el proceso de trabajo\?/ });
		const second = screen.getByRole("button", { name: /¿Cuál es el presupuesto\?/ });

		expect(first).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(first);
		expect(first).toHaveAttribute("aria-expanded", "true");

		fireEvent.click(second);
		expect(first).toHaveAttribute("aria-expanded", "false");
		expect(second).toHaveAttribute("aria-expanded", "true");

		fireEvent.click(second);
		expect(second).toHaveAttribute("aria-expanded", "false");
	});
});
