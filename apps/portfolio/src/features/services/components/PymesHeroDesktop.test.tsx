// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import PymesHeroDesktop from "./PymesHeroDesktop";

vi.mock("framer-motion", async () => {
	const React = await import("react");
	const MotionDiv = ({
		children,
		initial: _initial,
		animate: _animate,
		transition: _transition,
		...props
	}: React.HTMLAttributes<HTMLDivElement> & Record<string, unknown>) =>
		React.createElement("div", props, children);
	return { motion: { div: MotionDiv } };
});

describe("PymesHeroDesktop", () => {
	afterEach(cleanup);

	it("shows the Madrid business headline for variant A", () => {
		const { container } = render(<PymesHeroDesktop heroVariant="A" />);
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"El diseñador web para pymes en Madrid",
		);
		expect(screen.getByText("pymes en Madrid")).toHaveClass("text-gradient");
		expect(container.querySelector("br")).toHaveClass("hidden", "sm:block");
	});

	it("shows the conversion-focused headline for variant B", () => {
		render(<PymesHeroDesktop heroVariant="B" />);
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Más clientes locales con una web rápida y optimizada",
		);
		expect(screen.getByText("rápida y optimizada")).toHaveClass(
			"text-gradient",
		);
	});
});
