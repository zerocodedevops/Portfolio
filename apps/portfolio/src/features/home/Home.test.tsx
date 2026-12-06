// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";

const { route } = vi.hoisted(() => ({ route: { hash: "" } }));
type MockIntersectionObserverCallback = (
	entries: IntersectionObserverEntry[],
	observer: IntersectionObserver,
) => void;
const observedSections: Array<{ target: Element; callback: MockIntersectionObserverCallback }> = [];

function revealSection(target: Element) {
	const observed = observedSections.find((section) => section.target === target);
	if (!observed) throw new Error("Section is not observed");
	act(() => {
		observed.callback(
			[{ target, isIntersecting: true } as IntersectionObserverEntry],
			{} as IntersectionObserver,
		);
	});
}

function revealAllSections() {
	for (let index = 0; index < observedSections.length; index += 1) {
		const section = observedSections[index];
		act(() => {
			section.callback(
				[{ target: section.target, isIntersecting: true } as IntersectionObserverEntry],
				{} as IntersectionObserver,
			);
		});
	}
}

vi.mock("react-router-dom", () => ({
	useLocation: () => ({ hash: route.hash }),
	Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) =>
		<a href={to} {...props}>{children}</a>,
}));
vi.mock("@/components/common/SEO", () => ({
	Seo: ({ title, jsonLd }: { title: string; jsonLd: { "@graph": { name: string; telephone: string }[] } }) =>
		<div data-testid="seo" data-title={title} data-business={jsonLd["@graph"]?.[0]?.name} data-phone={jsonLd["@graph"]?.[0]?.telephone} />,
}));
vi.mock("@/components/layout/Layout", () => ({
	Layout: ({ children }: { children: React.ReactNode }) => <div data-testid="layout">{children}</div>,
}));
vi.mock("@/components/sections/Hero", () => ({ Hero: () => <section data-testid="hero" /> }));
vi.mock("@/components/sections/Contact", () => ({ Contact: () => <section id="contacto" data-testid="contact" /> }));
vi.mock("@/components/ui/ScrollJourneyOverlay", () => ({ ScrollJourneyOverlay: () => <div data-testid="journey-overlay" /> }));

beforeEach(() => {
	observedSections.length = 0;
	globalThis.IntersectionObserver = class IntersectionObserver {
		private readonly callback: MockIntersectionObserverCallback;
		constructor(callback: MockIntersectionObserverCallback) {
			this.callback = callback;
		}
		observe(target: Element) {
			observedSections.push({ target, callback: this.callback });
		}
		unobserve() {}
		disconnect() {}
	} as unknown as typeof IntersectionObserver;
});

describe("Home", () => {
	beforeEach(() => {
		route.hash = "";
		globalThis.scrollTo = vi.fn();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it("mounts its page sections and describes the real business in structured metadata", async () => {
		render(<Home />);
		revealAllSections();
		for (const sectionId of ["servicio", "projects", "proceso", "tarifas", "preguntas"]) {
			await waitFor(
				() => expect(document.getElementById(sectionId)).toBeInTheDocument(),
				{ timeout: 5000 },
			);
		}
		await waitFor(() => expect(screen.getByTestId("contact")).toBeInTheDocument(), {
			timeout: 5000,
		});
		expect(screen.getByTestId("layout")).toContainElement(screen.getByRole("main"));
		expect(screen.getByTestId("seo")).toHaveAttribute("data-title", "Diseño Web para Autónomos y Pymes en Madrid y Rivas | ZeroCode");
		expect(screen.getByTestId("seo")).toHaveAttribute("data-business", "ZeroCode DevOps - Diseño Web Autónomos y Pymes");
		expect(screen.getByTestId("seo")).toHaveAttribute("data-phone", "+34912622712");
		expect(globalThis.scrollTo).not.toHaveBeenCalled();
	});

	it("defers distant sections until they approach the viewport", async () => {
		render(<Home />);
		const contactSlot = document.querySelector('[data-deferred-section="contacto"]');
		expect(contactSlot).toBeInTheDocument();
		expect(screen.queryByTestId("contact")).not.toBeInTheDocument();

		revealSection(contactSlot as Element);
		await waitFor(() => expect(screen.getByTestId("contact")).toBeInTheDocument());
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

	it("waits for a deferred section before scrolling to its hash", () => {
		route.hash = "#contacto";
		vi.useFakeTimers();
		const target = document.createElement("section");
		target.id = "contacto";
		target.scrollIntoView = vi.fn();
		vi.spyOn(document, "querySelector")
			.mockReturnValueOnce(null)
			.mockReturnValue(target);
		render(<Home />);

		act(() => vi.advanceTimersByTime(150));
		expect(target.scrollIntoView).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(50));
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
