// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { Hero } from "./Hero";

afterEach(() => {
	cleanup();
});

describe("Hero", () => {
	it("renders the headline, subtitle, CTAs and Spain background image", () => {
		const { container } = render(<Hero />);
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Tecnología digital hecha con criterio.",
		);
		expect(
			screen.getByText(/Soluciones a medida para autónomos y pymes/),
		).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: /Cuéntame qué necesitas/ }),
		).toHaveAttribute("href", "#contacto");
		expect(
			screen.getByRole("link", { name: /Hablar por WhatsApp/ }),
		).toHaveAttribute("href", "https://wa.me/34912622712");
		expect(
			container.querySelector('img[src="/assets/redesign/hero-spain-bg.webp"]'),
		).toBeInTheDocument();
	});
});
