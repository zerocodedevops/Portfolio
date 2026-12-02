// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Hero } from "./Hero";

const motionPreferences = vi.hoisted(() => ({ reduced: false }));

vi.mock("framer-motion", async () => {
	const React = await import("react");
	const motion = new Proxy(
		{},
		{
			get: (_target, tag: string) =>
				React.forwardRef<HTMLElement, Record<string, unknown>>(
					({ children, ...props }, ref) => {
						const forwarded = { ...props };
						for (const key of [
							"initial",
							"animate",
							"transition",
							"whileInView",
							"viewport",
							"whileHover",
							"whileTap",
						]) {
							delete forwarded[key];
						}
						return React.createElement(
							tag,
							{ ...forwarded, ref },
							children as React.ReactNode,
						);
					},
				),
		},
	);
	return {
		motion,
		useReducedMotion: () => motionPreferences.reduced,
		useScroll: () => ({ scrollYProgress: {} }),
		useTransform: () => ({}),
	};
});

vi.mock("@/components/ui/Magnetic", () => ({
	Magnetic: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("./HeroCanvas3D", async () => {
	const React = await import("react");
	return {
		HeroCanvas3D: ({ reducedMotion }: { reducedMotion: boolean }) =>
			React.createElement("div", {
				"data-testid": "hero-canvas",
				"data-reduced-motion": String(reducedMotion),
			}),
	};
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	vi.useRealTimers();
	motionPreferences.reduced = false;
});

describe("Hero", () => {
	it("renders the main message, navigation links, studio profile and principles", () => {
		render(<Hero />);
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Diseño web y Producto Digital a medida.",
		);
		expect(
			screen.getByRole("link", { name: /Solicitar propuesta/ }),
		).toHaveAttribute("href", "#contacto");
		expect(
			screen.getByRole("link", { name: /Explorar proyectos/ }),
		).toHaveAttribute("href", "#projects");
		expect(screen.getByRole("img", { name: /David G\./ })).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { name: /Soy David G\./ }),
		).toBeInTheDocument();
		expect(screen.getByText("Ingeniería sin lastre")).toBeInTheDocument();
		expect(screen.getByText("Prototipos verificables")).toBeInTheDocument();
		expect(screen.getByText("Trato directo")).toBeInTheDocument();
	});

	it("mounts the 3D canvas when the browser becomes idle", async () => {
		let runIdle: (() => void) | undefined;
		const cancelIdleCallback = vi.fn();
		vi.stubGlobal("requestIdleCallback", (callback: () => void) => {
			runIdle = callback;
			return 17;
		});
		vi.stubGlobal("cancelIdleCallback", cancelIdleCallback);
		const { unmount } = render(<Hero />);
		expect(screen.queryByTestId("hero-canvas")).not.toBeInTheDocument();
		runIdle?.();
		expect(await screen.findByTestId("hero-canvas")).toHaveAttribute(
			"data-reduced-motion",
			"false",
		);
		unmount();
		expect(cancelIdleCallback).toHaveBeenCalledWith(17);
	});

	it("uses a short timeout when idle callbacks are unavailable", async () => {
		vi.useFakeTimers();
		vi.stubGlobal("requestIdleCallback", undefined);
		const { unmount } = render(<Hero />);
		expect(screen.queryByTestId("hero-canvas")).not.toBeInTheDocument();
		await act(async () => {
			await vi.advanceTimersByTimeAsync(120);
		});
		expect(screen.getByTestId("hero-canvas")).toHaveAttribute(
			"data-reduced-motion",
			"false",
		);
		unmount();
	});

	it("passes the reduced-motion preference to the deferred canvas", async () => {
		motionPreferences.reduced = true;
		vi.stubGlobal("requestIdleCallback", (callback: () => void) => {
			callback();
			return 1;
		});
		render(<Hero />);
		expect(await screen.findByTestId("hero-canvas")).toHaveAttribute(
			"data-reduced-motion",
			"true",
		);
	});
});
