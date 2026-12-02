// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Magnetic } from "./Magnetic";

const motionValues = vi.hoisted(() => ({
	values: [] as Array<{ value: number; set: ReturnType<typeof vi.fn> }>,
	reduced: false,
}));

vi.mock("framer-motion", () => {
	const motion = new Proxy(
		{},
		{
			get:
				(_target, tag: string) =>
				({ children, ...props }: React.HTMLAttributes<HTMLElement>) => {
					const cleanProps = { ...props } as Record<string, unknown>;
					delete cleanProps.initial;
					delete cleanProps.animate;
					delete cleanProps.transition;
					return React.createElement(tag, cleanProps, children);
				},
		},
	);
	return {
		motion,
		useMotionValue: (initial: number) => {
			const item = {
				value: initial,
				set: vi.fn((value: number) => {
					item.value = value;
				}),
			};
			motionValues.values.push(item);
			return item;
		},
		useReducedMotion: () => motionValues.reduced,
		useSpring: (value: unknown) => value,
	};
});

describe("Magnetic", () => {
	afterEach(() => {
		cleanup();
		motionValues.values = [];
		motionValues.reduced = false;
	});

	it("moves from the element center by the configured strength and resets on pointer leave", () => {
		const { container } = render(
			<Magnetic strength={0.5} className="magnetic">
				CTA
			</Magnetic>,
		);
		const element = container.querySelector(".magnetic")!;
		vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
			left: 10,
			top: 20,
			width: 100,
			height: 40,
			right: 110,
			bottom: 60,
			x: 10,
			y: 20,
			toJSON: () => ({}),
		});
		fireEvent.pointerMove(element, { clientX: 85, clientY: 60 });
		expect(motionValues.values[0].set).toHaveBeenCalledWith(12.5);
		expect(motionValues.values[1].set).toHaveBeenCalledWith(10);
		fireEvent.pointerLeave(element);
		expect(motionValues.values[0].set).toHaveBeenLastCalledWith(0);
		expect(motionValues.values[1].set).toHaveBeenLastCalledWith(0);
		expect(screen.getByText("CTA")).toBeInTheDocument();
	});

	it("does not move or attach animated transform styling when reduced motion is preferred", () => {
		motionValues.reduced = true;
		const { container } = render(<Magnetic>Quiet CTA</Magnetic>);
		const element = screen.getByText("Quiet CTA").parentElement!;
		fireEvent.pointerMove(element, { clientX: 500, clientY: 300 });
		fireEvent.pointerLeave(element);
		expect(
			motionValues.values.every(({ set }) => set.mock.calls.length === 0),
		).toBe(true);
		expect(element).not.toHaveStyle({ transform: expect.any(String) });
		expect(container.firstElementChild).toContainElement(
			screen.getByText("Quiet CTA"),
		);
	});
});
