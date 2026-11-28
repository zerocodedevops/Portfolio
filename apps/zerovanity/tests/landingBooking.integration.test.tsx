import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Landing from "../src/pages/Landing";

vi.mock("framer-motion", async () => {
	const React = await import("react");
	return {
		motion: new Proxy({}, { get: (_target, tag: string) => ({ children, ...props }: Record<string, unknown>) =>
			React.createElement(tag.replace("motion.", ""), props, children as React.ReactNode) }),
		AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
		useReducedMotion: () => false,
		useMotionValue: (initial: number) => ({ get: () => initial, set: vi.fn() }),
		useSpring: (value: unknown) => value,
		useScroll: () => ({ scrollYProgress: { get: () => 0, on: vi.fn(), clearListeners: vi.fn() } }),
		useTransform: (_value: unknown, _input: number[], output: number[]) => ({ get: () => output[0] }),
	};
});

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

describe("Landing → BookingModal integration", () => {
	afterEach(() => {
		cleanup();
		localStorage.clear();
	});

	it("opens the real booking modal from the landing CTA and restores focus on close without persistence or network", () => {
		const request = vi.fn();
		const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(request);
		const { container } = render(<MemoryRouter><Landing /></MemoryRouter>);
		const cta = screen.getAllByRole("button", { name: /Reservar cita/ })[0];
		cta.focus();
		fireEvent.click(cta);

		const dialog = screen.getByRole("dialog", { name: "Reserva tu Cita" });
		expect(dialog).toHaveAttribute("aria-modal", "true");
		expect(screen.getByText(/Paso 1: Selecciona tus servicios/)).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Cerrar reserva" }));
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(cta).toHaveFocus();
		expect(request).not.toHaveBeenCalled();
		expect(fetchSpy).toHaveBeenCalledTimes(0);
		expect(localStorage.length).toBe(0);
		expect(container.querySelectorAll("[role=dialog]")).toHaveLength(0);
	});
});
