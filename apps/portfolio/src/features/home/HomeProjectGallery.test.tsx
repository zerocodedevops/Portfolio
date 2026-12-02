// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeProjectGallery } from "./HomeProjectGallery";

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

describe("HomeProjectGallery", () => {
	it("renders J.Barranco real case and NeighNet without a space", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		expect(screen.getByRole("heading", { name: "J.Barranco" })).toBeVisible();
		expect(screen.getByText("NeighNet")).toBeVisible();
		expect(screen.queryByText("Neigh Net")).not.toBeInTheDocument();
	});

	it("connects J.Barranco to its live site and all eight demos to their local routes", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		const publicLink = screen.getByRole("link", { name: /Ver caso real/ });
		expect(publicLink).toHaveAttribute("href", "https://jbarrancolimpieza.com");
		expect(publicLink).toHaveAttribute("target", "_blank");
		expect(publicLink).toHaveAttribute("rel", "noopener noreferrer");

		const expectedDemos = [
			["Zero Plague", "/proyectos/zero-breakdown"],
			["Zero Atelier", "/proyectos/zero-chaos"],
			["NeighNet", "/proyectos/zerodelay"],
			["ZeroDelay", "/proyectos/zerodelay"],
			["ZeroChaos", "/proyectos/zero-chaos"],
			["ZeroShop", "/proyectos/zeroshop"],
			["ZeroRisk", "/proyectos/zero-breakdown"],
			["ZeroVanity", "/proyectos/zerovanity"],
		] as const;

		for (const [name, href] of expectedDemos) {
			expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
		}
	});
});
