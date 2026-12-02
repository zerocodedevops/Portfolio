// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import PymesSidebar from "./PymesSidebar";

describe("PymesSidebar", () => {
	afterEach(cleanup);

	it("shows the local business rationale, both statistics, SEO advice and eight service areas", () => {
		const { container } = render(<PymesSidebar />);
		const sidebar = container.querySelector("aside")!;
		expect(
			within(sidebar).getByRole("heading", {
				name: "Por qué es importante una buena web para tu negocio en Madrid",
			}),
		).toBeInTheDocument();
		expect(
			within(sidebar).getByRole("heading", { name: "Estadísticas Clave" }),
		).toBeInTheDocument();
		expect(within(sidebar).getByText("88%").parentElement).toHaveTextContent(
			"investigan online antes de comprar localmente",
		);
		expect(within(sidebar).getByText("53%").parentElement).toHaveTextContent(
			"abandona una web local que tarda más de 3s",
		);
		expect(
			within(sidebar).getByRole("heading", { name: "Consejo SEO Técnico" }),
		).toBeInTheDocument();
		expect(
			within(sidebar).getByRole("heading", { name: "Presencia en Madrid" }),
		).toBeInTheDocument();
		expect(within(sidebar).getAllByRole("listitem")).toHaveLength(8);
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
});
