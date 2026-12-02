// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	HomeFaqSection,
	HomeOfferSections,
	HomePricingSection,
	HomeProcessSections,
} from "./HomeOfferSections";

const motionTestState = vi.hoisted(() => ({
	frame: undefined as ((time: number, delta: number) => void) | undefined,
	reducedMotion: false,
	setMotionValue: vi.fn(),
}));

afterEach(() => {
	cleanup();
	motionTestState.frame = undefined;
	motionTestState.reducedMotion = false;
	motionTestState.setMotionValue.mockClear();
});

describe("Home offer sections", () => {
	it("advances the service marquee when motion is allowed", () => {
		motionTestState.reducedMotion = false;
		motionTestState.setMotionValue.mockClear();
		render(<HomeOfferSections />);

		expect(motionTestState.frame).toBeTypeOf("function");
		motionTestState.frame?.(500, 250);
		expect(motionTestState.setMotionValue).toHaveBeenCalledWith(-0.55);
	});

	it("does not advance the service marquee when reduced motion is preferred", () => {
		motionTestState.reducedMotion = true;
		motionTestState.setMotionValue.mockClear();
		render(<HomeOfferSections />);

		expect(motionTestState.frame).toBeTypeOf("function");
		motionTestState.frame?.(500, 250);
		expect(motionTestState.setMotionValue).not.toHaveBeenCalled();
		motionTestState.reducedMotion = false;
	});

	it("renders the two service pillars with their contact actions", () => {
		render(<HomeOfferSections />);

		expect(
			screen.getByRole("heading", {
				name: "Dos pilares técnicos, un mismo estándar.",
			}),
		).toBeVisible();
		expect(screen.getByText("APLICACIONES Y PRODUCTO DIGITAL")).toBeVisible();
		expect(
			screen.getByRole("link", { name: "Consultar para mi web" }),
		).toHaveAttribute("href", "#contacto");
		expect(
			screen.getByRole("link", { name: "Plantear un producto" }),
		).toHaveAttribute("href", "#contacto");
	});

	it("renders all four process stages in their intended order", () => {
		const { container } = render(<HomeProcessSections />);

		expect(
			screen.getByRole("heading", {
				name: "Cuatro etapas claras, sin fricción.",
			}),
		).toBeInTheDocument();
		const process = container.querySelector<HTMLElement>("#proceso");
		expect(process).not.toBeNull();
		const titles = within(process)
			.getAllByRole("heading", { level: 3 })
			.map((heading) => heading.textContent);
		expect(titles).toEqual([
			"Diagnóstico",
			"Arquitectura y Diseño",
			"Desarrollo",
			"Despliegue y Soporte",
		]);
	});

	it("shows both pricing levels and keeps the external WhatsApp link isolated", () => {
		render(<HomePricingSection />);

		expect(
			screen.getByRole("heading", { name: "Presencia profesional rápida" }),
		).toBeVisible();
		expect(
			screen.getByRole("heading", { name: "Plataformas y producto digital" }),
		).toBeVisible();
		expect(screen.getByText("Certificado SSL")).toBeVisible();
		expect(
			screen.getByText("Portales de cliente y flujos interactivos"),
		).toBeVisible();
		const whatsapp = screen.getByRole("link", { name: "WhatsApp" });
		expect(whatsapp).toHaveAttribute("target", "_blank");
		expect(whatsapp).toHaveAttribute("rel", "noopener noreferrer");
	});

	it("keeps one FAQ answer open and supports close, switch and reopen", () => {
		render(<HomeFaqSection />);

		const questions = screen.getAllByRole("button");
		expect(questions).toHaveLength(3);
		expect(questions[0]).toHaveAttribute("aria-expanded", "true");
		expect(questions[1]).toHaveAttribute("aria-expanded", "false");
		expect(screen.getByText(/Nivel 1 \(Lanzamiento Esencial\)/)).toBeVisible();

		fireEvent.click(questions[0]);
		expect(questions[0]).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(questions[1]);
		expect(questions[1]).toHaveAttribute("aria-expanded", "true");
		expect(questions[0]).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(questions[2]);
		expect(questions[2]).toHaveAttribute("aria-expanded", "true");
		expect(questions[1]).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(questions[2]);
		expect(questions[2]).toHaveAttribute("aria-expanded", "false");
	});
});

vi.mock("framer-motion", async () => {
	const React = await import("react");
	const motionComponent = (tag: string) =>
		React.forwardRef<
			HTMLElement,
			Record<string, unknown> & { children?: React.ReactNode }
		>(
			(
				{
					children,
					initial: _initial,
					animate: _animate,
					exit: _exit,
					transition: _transition,
					viewport: _viewport,
					whileInView: _whileInView,
					style: _style,
					...props
				},
				ref,
			) =>
				React.createElement(
					tag,
					{ ...props, ref },
					children as React.ReactNode,
				),
		);
	return {
		AnimatePresence: ({ children }: { children: React.ReactNode }) => (
			<>{children}</>
		),
		motion: new Proxy(
			{},
			{ get: (_target, tag: string) => motionComponent(tag) },
		),
		useAnimationFrame: (frame: (time: number, delta: number) => void) => {
			motionTestState.frame = frame;
		},
		useMotionValue: (value: number) => ({
			get: () => value,
			set: motionTestState.setMotionValue,
		}),
		useReducedMotion: () => motionTestState.reducedMotion,
		useScroll: () => ({ scrollY: {}, scrollYProgress: {} }),
		useSpring: (value: unknown) => value,
		useTransform: (_value: unknown, range?: unknown) =>
			Array.isArray(range) ? { get: () => 0 } : 0,
		useVelocity: () => ({}),
	};
});
