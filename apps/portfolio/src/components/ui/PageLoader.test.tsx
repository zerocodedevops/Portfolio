// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { PageLoader } from "./PageLoader";

describe("PageLoader", () => {
	afterEach(cleanup);

	it("uses its default loading message", () => {
		const { container } = render(<PageLoader />);
		expect(screen.getByText("Loading...")).toBeInTheDocument();
		expect(
			container.querySelectorAll("div.border-2.rounded-full"),
		).toHaveLength(2);
	});

	it("shows the route-specific loading message", () => {
		render(<PageLoader text="Abriendo demo Zero Shop..." />);
		expect(screen.getByText("Abriendo demo Zero Shop...")).toBeInTheDocument();
	});
});
