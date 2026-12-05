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
	it("renders the J.Barranco case and NeighNet with the published names", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		expect(screen.getByRole("heading", { name: "J.Barranco · Web comercial" })).toBeVisible();
		expect(screen.getByText("NeighNet")).toBeVisible();
		expect(screen.queryByText("Neigh Net")).not.toBeInTheDocument();
	});

	it("connects the public case and all eight demos to their current routes", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		const publicLink = screen.getByRole("link", { name: "Visitar web" });
		expect(publicLink).toHaveAttribute("href", "https://jbarrancolimpieza.com");
		expect(publicLink).toHaveAttribute("target", "_blank");
		expect(publicLink).toHaveAttribute("rel", "noopener noreferrer");

		const expectedDemos = [
			["NeighNet", "/proyectos/neighnet"],
			["Zero Vanity", "/proyectos/zerovanity"],
			["Zero Chaos", "/proyectos/zero-chaos"],
			["Zero Delay", "/proyectos/zerodelay"],
			["Zero Risk", "/proyectos/zerorisk.html"],
			["Zero Atelier", "/proyectos/zeroatelier.html"],
			["Zero Plague", "/proyectos/zeroplague/index.html"],
			["Zero Shop", "/proyectos/zeroshop"],
		] as const;

		for (const [name, href] of expectedDemos) {
			const projectHeading = screen.getByRole("heading", { name, level: 4 });
			expect(projectHeading.closest("a")).toHaveAttribute("href", href);
		}
	});
});
