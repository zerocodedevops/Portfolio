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

	it("opens the public site in a new tab and the internal demos in the current tab", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		const publicLink = screen.getByRole("link", { name: "Visitar web" });
		expect(publicLink).toHaveAttribute("href", "https://jbarrancolimpieza.com");
		expect(publicLink).toHaveAttribute("target", "_blank");
		expect(publicLink).toHaveAttribute("rel", "noopener noreferrer");

		const erpDemo = screen.getByRole("link", { name: "Explorar demo" });
		expect(erpDemo).toHaveAttribute("href", "/proyectos/jbarranco/");
		expect(erpDemo).not.toHaveAttribute("target");
		expect(erpDemo).toHaveAttribute("data-demo-entry");

		const expectedDemos = [
			["NeighNet", "/proyectos/neighnet/"],
			["InciNet", "/proyectos/incinet/"],
			["Zero Vanity", "/proyectos/zerovanity"],
			["Zero Chaos", "/proyectos/zero-chaos"],
			["Zero Delay", "/proyectos/zerodelay"],
			["Zero Atelier", "/proyectos/zeroatelier.html"],
			["Zero Risk", "/proyectos/zerorisk.html"],
			["Zero Breakdown", "/proyectos/zero-breakdown"],
			["Zero Plague", "/proyectos/zeroplague/index.html"],
			["Zero Shop", "/proyectos/zeroshop"],
		] as const;

		expect(screen.getAllByRole("heading", { level: 4 }).map((heading) => heading.textContent))
			.toEqual(expectedDemos.map(([name]) => name));

		for (const [name, href] of expectedDemos) {
			const projectHeading = screen.getByRole("heading", { name, level: 4 });
			const demoLink = projectHeading.closest("a");
			expect(demoLink).toHaveAttribute("href", href);
			expect(demoLink).not.toHaveAttribute("target");
			expect(demoLink).toHaveAttribute("data-demo-entry");
		}
	});
});
