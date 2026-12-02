// @vitest-environment jsdom
import { render } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from "./BrandIcons";

describe("BrandIcons", () => {
	it.each([
		["GitHub", GithubIcon],
		["LinkedIn", LinkedinIcon],
		["WhatsApp", WhatsAppIcon],
	])("renders the decorative %s SVG with its supplied class", (_name, Icon) => {
		const { container } = render(<Icon className="size-5 text-current" />);

		const svg = container.querySelector("svg");
		expect(svg).not.toBeNull();
		expect(svg).toHaveAttribute("aria-hidden", "true");
		expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
		expect(svg).toHaveClass("size-5", "text-current");
		expect(svg.querySelector("path")).not.toBeNull();
	});

	it("includes the LinkedIn mark details and WhatsApp's fill-only path", () => {
		const { container, rerender } = render(<LinkedinIcon />);
		const linkedIn = container.querySelector("svg");
		expect(linkedIn?.querySelector("rect")).not.toBeNull();
		expect(linkedIn?.querySelector("circle")).not.toBeNull();

		rerender(<WhatsAppIcon />);
		expect(container.querySelector("svg")).toHaveAttribute(
			"fill",
			"currentColor",
		);
		expect(container.querySelector("svg")).toHaveAttribute("stroke", "none");
	});
});
