// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Skills } from "./Skills";

const { translations } = vi.hoisted(() => ({
	translations: {} as Record<string, string>,
}));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => translations[key] ?? key }),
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
			transition: _transition,
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) =>
			React.createElement(tag, props, children);
	return {
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
	};
});

vi.mock("recharts", () => {
	const Chart = ({ children }: { children?: ReactNode }) => (
		<div>{children}</div>
	);
	return {
		PolarAngleAxis: () => <span data-testid="polar-angle-axis" />,
		PolarGrid: () => <span data-testid="polar-grid" />,
		PolarRadiusAxis: () => <span data-testid="polar-radius-axis" />,
		Radar: () => <span data-testid="radar" />,
		RadarChart: ({ children }: { children?: ReactNode }) => (
			<div data-testid="radar-chart">{children}</div>
		),
		ResponsiveContainer: Chart,
		Tooltip: () => <span data-testid="chart-tooltip" />,
	};
});

vi.mock("@/hooks/useScrollAnimation", () => ({
	fadeInUp: {},
	staggerContainer: {},
}));

describe("Skills", () => {
	beforeEach(() => {
		Object.keys(translations).forEach((key) => {
			delete translations[key];
		});
	});
	afterEach(cleanup);

	it("renders translated headings, benefit content and the radar chart", () => {
		translations["skills.title"] = "Capacidades";
		translations["skills.subtitle"] = "Tecnología con propósito";
		translations["skills.aiBadge"] = "IA aplicada";
		const { container } = render(<Skills />);

		expect(container.querySelector("section#skills")).toBeInTheDocument();
		expect(screen.getByText("Tecnología con propósito")).toBeInTheDocument();
		expect(screen.getByText("IA aplicada")).toBeInTheDocument();
		for (const benefit of [
			"Velocidad Extrema",
			"Estabilidad Total",
			"SEO Integrado",
		]) {
			expect(
				screen.getByRole("heading", { name: benefit }),
			).toBeInTheDocument();
		}
		expect(screen.getByTestId("radar-chart")).toBeInTheDocument();
		expect(screen.getByTestId("radar")).toBeInTheDocument();
		expect(container.querySelector("details")).toBeInTheDocument();
	});

	it("shows all technical categories and assigns the correct translated level thresholds", () => {
		for (const [key, value] of Object.entries({
			"skills.categories.frontend.title": "Frontend traducido",
			"skills.categories.frontend.description": "Interfaz",
			"skills.categories.backend.title": "Backend traducido",
			"skills.categories.backend.description": "Servicios",
			"skills.categories.testing.title": "Testing traducido",
			"skills.categories.testing.description": "Calidad",
			"skills.categories.devops.title": "DevOps traducido",
			"skills.categories.devops.description": "Entrega",
			"skills.levels.expert": "Experto",
			"skills.levels.advanced": "Avanzado",
			"skills.levels.proficient": "Competente",
			"skills.levels.competent": "Básico",
		}))
			translations[key] = value;

		const { container } = render(<Skills />);
		for (const title of [
			"Frontend traducido",
			"Backend traducido",
			"Testing traducido",
			"DevOps traducido",
		]) {
			expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
		}
		for (const skill of ["React", "Firebase Hosting", "Playwright", "Git"]) {
			expect(screen.getByText(skill)).toBeInTheDocument();
		}
		for (const level of ["Experto", "Avanzado", "Competente", "Básico"]) {
			expect(screen.getAllByText(level).length).toBeGreaterThan(0);
		}
		const reactBar = screen.getByText("React").closest("div.group");
		expect(reactBar).toHaveTextContent("Experto");
		expect(reactBar?.querySelector(".bg-gradient-to-r")).toHaveClass(
			"from-cyan-500",
			"to-blue-500",
		);
		const skillBars = container.querySelectorAll(".space-y-5 > div.group");
		expect(skillBars).toHaveLength(19);
	});

	it("keeps the technical stack collapsed until its summary is activated", async () => {
		const { container } = render(<Skills />);
		const details = container.querySelector("details")!;
		const summary = within(details)
			.getByText("Para Techies / CTOs curiosos")
			.closest("summary")!;
		expect(details).not.toHaveAttribute("open");
		summary.click();
		expect(details).toHaveAttribute("open");
		expect(
			within(details).getByRole("heading", { name: "Soft Skills" }),
		).toBeInTheDocument();
		expect(
			within(details).getByText("Resolución de Problemas"),
		).toBeInTheDocument();
		expect(
			within(details).getByText("Aprendizaje Autónomo").parentElement,
		).toHaveTextContent("100%");
	});
});
