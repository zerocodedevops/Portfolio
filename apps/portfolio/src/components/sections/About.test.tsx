// @vitest-environment jsdom
import { cleanup, render, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { About } from "./About";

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
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) =>
			React.createElement(tag, props, children);
	return {
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
	};
});

vi.mock("@/hooks/useScrollAnimation", () => ({
	fadeInUp: {},
	staggerContainer: {},
}));

describe("About", () => {
	beforeEach(() => {
		Object.keys(translations).forEach((key) => {
			delete translations[key];
		});
	});
	afterEach(cleanup);

	it("renders its translated section title and subtitle", () => {
		translations["about.title"] = "Quiénes somos";
		translations["about.subtitle"] = "Desarrollo local y directo";
		const { container } = render(<About />);
		const section = container.querySelector<HTMLElement>("section#about")!;
		expect(
			within(section).getByRole("heading", { level: 2, name: "Quiénes somos" }),
		).toBeInTheDocument();
		expect(
			within(section).getByText("Desarrollo local y directo"),
		).toBeInTheDocument();
	});

	it("presents the four profile metrics and the three service benefits", () => {
		const { container } = render(<About />);
		const section = container.querySelector<HTMLElement>("section#about")!;
		for (const [value, label] of [
			["100%", "Personalizado"],
			["AI", "Potenciado"],
			["Rivas", "Ubicación"],
			["Lanzamiento", "Rápido"],
		]) {
			const metric = within(section).getByText(value).parentElement!;
			expect(metric).toHaveTextContent(label);
		}
		for (const heading of [
			"Presencia Digital de Élite",
			"Desarrollo Potenciado por IA",
			"Trato Directo y Local",
		]) {
			expect(
				within(section).getByRole("heading", { level: 3, name: heading }),
			).toBeInTheDocument();
		}
		expect(
			within(section).getByText(/profesional dedicado en Madrid/),
		).toBeInTheDocument();
	});
});
