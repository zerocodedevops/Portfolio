// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Layout } from "./Layout";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));
vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));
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
			whileHover: _whileHover,
			whileTap: _whileTap,
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) =>
			React.createElement(tag, props, children);
	return {
		AnimatePresence: ({ children }: { children: React.ReactNode }) => (
			<>{children}</>
		),
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
		useReducedMotion: () => false,
		useScroll: () => ({ scrollYProgress: {} }),
		useSpring: (value: unknown) => value,
	};
});

describe("Layout", () => {
	beforeEach(() => {
		navigate.mockReset();
		window.scrollTo = vi.fn();
		Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("places the page content between the shared navigation and footer", () => {
		const { container } = render(
			<Layout>
				<h1>Contenido de la página</h1>
			</Layout>,
		);
		const shell = container.firstElementChild!;
		expect(shell.children[0].tagName).toBe("HEADER");
		expect(
			within(shell.children[1] as HTMLElement).getByRole("heading", {
				name: "Contenido de la página",
			}),
		).toBeInTheDocument();
		expect(shell.children[2].tagName).toBe("FOOTER");
		expect(
			within(shell.children[0] as HTMLElement).getByRole("navigation", {
				name: "Navegación principal",
			}),
		).toBeInTheDocument();
		expect(
			within(shell.children[2] as HTMLElement).getByRole("heading", {
				name: "Navegación",
			}),
		).toBeInTheDocument();
	});

	it("keeps the shared header and footer navigation functional around route content", () => {
		render(
			<Layout>
				<p>Contenido</p>
			</Layout>,
		);
		fireEvent.click(screen.getByRole("link", { name: "Aviso legal" }));
		expect(navigate).toHaveBeenCalledWith("/aviso-legal");
		fireEvent.click(
			screen.getByRole("link", { name: "ZeroCode DevOps, inicio" }),
		);
		expect(navigate).toHaveBeenCalledWith("/");
		expect(screen.getByText("Contenido")).toBeInTheDocument();
	});
});
