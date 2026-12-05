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
	it("renders the J.Barranco real case and NeighNet without a space", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		expect(screen.getAllByRole("heading", { name: /J\.Barranco/ })).toHaveLength(2);
		expect(screen.getAllByRole("heading", { name: /J\.Barranco/ })[0]).toBeVisible();
		expect(screen.getByText("NeighNet")).toBeVisible();
		expect(screen.queryByText("Neigh Net")).not.toBeInTheDocument();
	});

	it("connects J.Barranco and all nine demos to their published routes", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		const publicLink = screen.getByRole("link", { name: /Visitar web/ });
		expect(publicLink).toHaveAttribute("href", "https://jbarrancolimpieza.com");
		expect(publicLink).toHaveAttribute("target", "_blank");
		expect(publicLink).toHaveAttribute("rel", "noopener noreferrer");

		const erpLink = screen.getByRole("link", { name: /Explorar demo/ });
		expect(erpLink).toHaveAttribute("href", "/proyectos/jbarranco");

		const expectedDemos = [
			["Zero Chaos", "/proyectos/zero-chaos"],
			["Zero Delay", "/proyectos/zerodelay"],
			["Zero Shop", "/proyectos/zeroshop"],
			["Zero Vanity", "/proyectos/zerovanity"],
			["Zero Breakdown", "/proyectos/zero-breakdown"],
			["Zero Risk", "/proyectos/zerorisk.html"],
			["Zero Atelier", "/proyectos/zeroatelier.html"],
			["Zero Plague", "/proyectos/zeroplague/index.html"],
			["NeighNet", "/proyectos/neighnet"],
		] as const;

		for (const [name, href] of expectedDemos) {
			expect(screen.getByRole("link", { name: new RegExp(name) })).toHaveAttribute(
				"href",
				href,
			);
		}
	});

	it("defers all nine below-the-fold demo previews", () => {
		render(
			<MemoryRouter>
				<HomeProjectGallery />
			</MemoryRouter>,
		);

		const previews = screen.getAllByRole("img", { name: /^Vista previa de / });
		expect(previews).toHaveLength(9);
		for (const preview of previews) {
			expect(preview).toHaveAttribute("loading", "lazy");
		}
	});
});
