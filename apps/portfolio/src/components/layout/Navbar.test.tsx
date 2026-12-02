// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Navbar } from "./Navbar";

const { navigate, reducedMotion } = vi.hoisted(() => ({
	navigate: vi.fn(),
	reducedMotion: { value: false },
}));

vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));
vi.mock("@/components/ui/Magnetic", () => ({
	Magnetic: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	),
}));
vi.mock("framer-motion", async () => {
	const React = await import("react");
	const motionTag =
		(tag: string) =>
		({
			children,
			initial: _initial,
			animate: _animate,
			exit: _exit,
			transition: _transition,
			style: _style,
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) =>
			React.createElement(tag, props, children);
	return {
		AnimatePresence: ({ children }: { children: React.ReactNode }) => (
			<>{children}</>
		),
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
		useReducedMotion: () => reducedMotion.value,
		useScroll: () => ({ scrollYProgress: {} }),
		useSpring: (value: unknown) => value,
	};
});

describe("Portfolio Navbar", () => {
	beforeEach(() => {
		navigate.mockReset();
		reducedMotion.value = false;
		window.scrollTo = vi.fn();
		Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
	});

	afterEach(() => {
		cleanup();
		document.querySelector("#tarifas, #contacto")?.remove();
		vi.restoreAllMocks();
	});

	it("opens and closes the mobile navigation with an accurate accessible name and state", () => {
		render(<Navbar />);
		const toggle = screen.getByRole("button", { name: "Abrir menú" });
		expect(toggle).toHaveAttribute("aria-expanded", "false");

		fireEvent.click(toggle);
		expect(screen.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute(
			"aria-expanded",
			"true",
		);
		expect(screen.getAllByRole("link", { name: /Tarifas/ })).toHaveLength(2);

		fireEvent.click(screen.getByRole("button", { name: "Cerrar menú" }));
		expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		expect(screen.getAllByRole("link", { name: /Tarifas/ })).toHaveLength(1);
	});

	it("scrolls to an existing section with header offset and closes the mobile menu", () => {
		document.body.innerHTML += '<section id="tarifas"></section>';
		render(<Navbar />);
		const header = document.querySelector("header")!;
		const target = document.getElementById("tarifas")!;
		vi.spyOn(header, "getBoundingClientRect").mockReturnValue({
			height: 80,
		} as DOMRect);
		vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
			top: 640,
		} as DOMRect);
		Object.defineProperty(window, "scrollY", {
			configurable: true,
			value: 100,
		});

		fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
		fireEvent.click(screen.getAllByRole("link", { name: /Tarifas/ })[1]);

		expect(window.scrollTo).toHaveBeenCalledWith({
			top: 660,
			behavior: "smooth",
		});
		expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		expect(navigate).not.toHaveBeenCalled();
	});

	it("uses automatic scrolling for reduced motion and navigates when an anchor is absent", () => {
		reducedMotion.value = true;
		document.body.innerHTML += '<section id="contacto"></section>';
		render(<Navbar />);
		vi.spyOn(
			document.getElementById("contacto")!,
			"getBoundingClientRect",
		).mockReturnValue({ top: 200 } as DOMRect);
		vi.spyOn(
			document.querySelector("header")!,
			"getBoundingClientRect",
		).mockReturnValue({ height: 64 } as DOMRect);

		fireEvent.click(
			screen.getByRole("button", { name: "Solicitar propuesta" }),
		);
		expect(window.scrollTo).toHaveBeenCalledWith({
			top: 136,
			behavior: "auto",
		});
		expect(document.querySelector('[aria-hidden="true"].fixed')).toBeNull();

		fireEvent.click(
			document.querySelector<HTMLAnchorElement>('a[href="#sobre-mi"]')!,
		);
		expect(navigate).toHaveBeenCalledWith("/#sobre-mi");
	});

	it("navigates the logo home and scrolls the page to the top", () => {
		render(<Navbar />);
		fireEvent.click(
			screen.getByRole("link", { name: "ZeroCode DevOps, inicio" }),
		);
		expect(navigate).toHaveBeenCalledWith("/");
		expect(window.scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: "smooth",
		});
	});

	it("updates the header treatment after scrolling and removes its listener on unmount", () => {
		const { unmount } = render(<Navbar />);
		const header = document.querySelector("header")!;
		expect(header.className).toContain("bg-[#09090B]/90");
		Object.defineProperty(window, "scrollY", { configurable: true, value: 32 });
		fireEvent.scroll(window);
		expect(header.className).toContain("bg-[#09090B]/95");

		const removeSpy = vi.spyOn(window, "removeEventListener");
		unmount();
		expect(removeSpy).toHaveBeenCalledWith("scroll", expect.any(Function));
	});
});
