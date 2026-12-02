// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeaturedProject } from "./FeaturedProject";

const { translations, openWindow } = vi.hoisted(() => ({
	translations: {} as Record<string, string>,
	openWindow: vi.fn(),
}));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => translations[key] ?? key }),
	Trans: ({ i18nKey, children }: { i18nKey: string; children?: ReactNode }) => (
		<>{translations[i18nKey] ?? children}</>
	),
}));

vi.mock("framer-motion", async () => {
	const React = await import("react");
	const motionTag =
		(tag: string) =>
		({
			children,
			variants: _variants,
			initial: _initial,
			whileInView: _whileInView,
			viewport: _viewport,
			custom: _custom,
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) =>
			React.createElement(tag, props, children);
	return {
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
	};
});

vi.mock("@/components/ui", () => ({
	Button: ({
		children,
		onClick,
	}: {
		children: ReactNode;
		onClick: () => void;
	}) => (
		<button type="button" onClick={onClick}>
			{children}
		</button>
	),
	TechBadge: ({ tech }: { tech: string }) => <span>{tech}</span>,
}));

vi.mock("@/components/ui/BrandIcons", () => ({
	GithubIcon: () => <span aria-hidden="true">GitHub</span>,
}));
vi.mock("@/hooks/useScrollAnimation", () => ({
	fadeInUp: {},
	slideInLeft: {},
	slideInRight: {},
}));
vi.mock("@/assets/projects/featured_project_dashboard.webp", () => ({
	default: "/featured-dashboard.webp",
}));

describe("FeaturedProject", () => {
	beforeEach(() => {
		Object.keys(translations).forEach((key) => {
			delete translations[key];
		});
		openWindow.mockReset();
		vi.stubGlobal("open", openWindow);
	});
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it("renders the translated project content, image, feature list, stack and stats", () => {
		translations["featuredProject.badge"] = "Caso destacado";
		translations["featuredProject.projectTitle"] = "Gestión de comunidades";
		translations["featuredProject.description"] =
			"Una plataforma para administradores.";
		translations["featuredProject.stackTitle"] = "Tecnologías";
		const { container } = render(<FeaturedProject />);

		expect(
			screen.getByRole("heading", { name: /Proyectos Destacados/ }),
		).toBeInTheDocument();
		expect(screen.getByText("Caso destacado")).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { name: "Gestión de comunidades" }),
		).toBeInTheDocument();
		expect(
			screen.getByText("Una plataforma para administradores."),
		).toBeInTheDocument();
		expect(
			screen.getByRole("img", { name: "ZeroCode Project Dashboard" }),
		).toHaveAttribute("src", "/featured-dashboard.webp");
		for (const feature of [
			"dashboard",
			"management",
			"calendar",
			"realtime",
			"pdf",
			"mobile",
		]) {
			expect(
				screen.getByText(`featuredProject.features.${feature}`),
			).toBeInTheDocument();
		}
		for (const technology of [
			"React",
			"TypeScript",
			"Vite",
			"Tailwind",
			"Firebase",
			"Capacitor",
		]) {
			expect(screen.getByText(technology)).toBeInTheDocument();
		}
		for (const stat of ["31K+", "222", "151", "100+"])
			expect(screen.getByText(stat)).toBeInTheDocument();
		expect(container.querySelectorAll("ul li")).toHaveLength(6);
	});

	it("opens the demo and source repository in separate tabs", () => {
		translations["featuredProject.buttons.demo"] = "Ver demo";
		translations["featuredProject.buttons.code"] = "Ver código";
		render(<FeaturedProject />);
		fireEvent.click(screen.getByRole("button", { name: "Ver demo" }));
		fireEvent.click(screen.getByRole("button", { name: "Ver código" }));
		expect(openWindow).toHaveBeenNthCalledWith(
			1,
			"https://j-barranco.web.app",
			"_blank",
		);
		expect(openWindow).toHaveBeenNthCalledWith(
			2,
			"https://github.com/zerocodedevops",
			"_blank",
		);
	});
});
