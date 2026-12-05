// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";

const { route } = vi.hoisted(() => ({ route: { hash: "" } }));

vi.mock("react-router-dom", () => ({ useLocation: () => ({ hash: route.hash }) }));
vi.mock("@/components/common/SEO", () => ({
	Seo: ({ title, jsonLd }: { title: string; jsonLd: { "@graph": { name: string; telephone: string }[] } }) =>
		<div data-testid="seo" data-title={title} data-business={jsonLd["@graph"]?.[0]?.name} data-phone={jsonLd["@graph"]?.[0]?.telephone} />,
}));
vi.mock("@/components/layout/Layout", () => ({
	Layout: ({ children }: { children: React.ReactNode }) => <div data-testid="layout">{children}</div>,
}));
vi.mock("@/components/sections/Hero", () => ({ Hero: () => <section data-testid="hero" /> }));
vi.mock("@/components/sections/AboutSection", () => ({ AboutSection: () => <section data-testid="about" /> }));
vi.mock("@/components/sections/Contact", () => ({ Contact: () => <section data-testid="contact" /> }));
vi.mock("@/components/ui/CustomCursor", () => ({ CustomCursor: () => <div data-testid="custom-cursor" /> }));
vi.mock("@/components/ui/ScrollJourneyOverlay", () => ({ ScrollJourneyOverlay: () => <div data-testid="journey-overlay" /> }));
vi.mock("@/components/ui/LusionFluidCanvas", () => ({ LusionFluidCanvas: () => <div data-testid="fluid-canvas" /> }));
vi.mock("./HomeOfferSections", () => ({
	HomeOfferSections: () => <section data-testid="offers" />,
	HomeProcessSections: () => <section data-testid="process" />,
	HomePricingSection: () => <section data-testid="pricing" />,
	HomeCapabilitiesSection: () => <section data-testid="capabilities" />,
	HomeFaqSection: () => <section data-testid="faq" />,
}));
vi.mock("./HomeProjectGallery", () => ({ HomeProjectGallery: () => <section data-testid="projects" /> }));

describe("Home", () => {
	beforeEach(() => {
		route.hash = "";
		globalThis.scrollTo = vi.fn();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
		vi.useRealTimers();
	});

	it("mounts its page sections and describes the real business in structured metadata", async () => {
		render(<Home />);
		for (const testId of ["hero", "offers", "projects", "process", "pricing", "faq", "contact", "fluid-canvas"]) {
			expect(await screen.findByTestId(testId)).toBeInTheDocument();
		}
		expect(screen.getByTestId("layout")).toContainElement(screen.getByRole("main"));
		expect(screen.getByTestId("seo")).toHaveAttribute("data-title", "Diseño Web para Autónomos y Pymes en Madrid y Rivas | ZeroCode");
		expect(screen.getByTestId("seo")).toHaveAttribute("data-business", "ZeroCode DevOps - Diseño Web Autónomos y Pymes");
		expect(screen.getByTestId("seo")).toHaveAttribute("data-phone", "+34912622712");
		expect(globalThis.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
	});

	it("changes appearance without removing the current gallery or contact form", async () => {
		vi.stubEnv("VITE_ZERO_APPEARANCE", "classic");
		render(<Home />);
		expect(await screen.findByTestId("projects")).toBeInTheDocument();
		expect(await screen.findByTestId("contact")).toBeInTheDocument();
		expect(screen.getByTestId("journey-overlay")).toBeInTheDocument();
		expect(screen.queryByTestId("custom-cursor")).not.toBeInTheDocument();
		expect(screen.queryByTestId("fluid-canvas")).not.toBeInTheDocument();
	});

	it("scrolls to a target after a hash navigation delay", () => {
		route.hash = "#contacto";
		vi.useFakeTimers();
		const target = document.createElement("section");
		target.id = "contacto";
		target.scrollIntoView = vi.fn();
		vi.spyOn(document, "querySelector").mockReturnValue(target);
		render(<Home />);
		expect(globalThis.scrollTo).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(150));
		expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
	});

	it("does not fail when a requested hash target is absent", () => {
		route.hash = "#missing";
		vi.useFakeTimers();
		vi.spyOn(document, "querySelector").mockReturnValue(null);
		render(<Home />);
		expect(() => act(() => vi.advanceTimersByTime(150))).not.toThrow();
	});
});
