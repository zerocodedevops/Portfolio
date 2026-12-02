// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useABTest } from "./useABTest";
import { useDebounce } from "./useDebounce";
import { useMediaQuery } from "./useMediaQuery";
import { useUserInteraction } from "./useUserInteraction";

function UserInteractionOutput() {
	return createElement("output", null, String(useUserInteraction()));
}

const originalMatchMedia = window.matchMedia;

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
	vi.restoreAllMocks();
	vi.useRealTimers();
	if (originalMatchMedia) {
		Object.defineProperty(window, "matchMedia", {
			configurable: true,
			value: originalMatchMedia,
		});
	} else {
		Reflect.deleteProperty(window, "matchMedia");
	}
});

describe("useDebounce", () => {
	it("updates after the delay and cancels a superseded value", () => {
		vi.useFakeTimers();
		const { result, rerender } = renderHook(
			({ value }) => useDebounce(value, 100),
			{ initialProps: { value: "first" } },
		);

		expect(result.current).toBe("first");
		act(() => vi.advanceTimersByTime(60));
		rerender({ value: "second" });
		act(() => vi.advanceTimersByTime(99));
		expect(result.current).toBe("first");
		act(() => vi.advanceTimersByTime(1));
		expect(result.current).toBe("second");
	});
});

describe("useABTest", () => {
	it("uses a stored valid variant without drawing a new one", () => {
		localStorage.setItem("ab_test_home-hero", "B");
		const random = vi.spyOn(Math, "random");

		const { result } = renderHook(() => useABTest("home-hero"));

		expect(result.current).toBe("B");
		expect(random).not.toHaveBeenCalled();
	});

	it.each([
		{ draw: 0.2, expected: "A" },
		{ draw: 0.8, expected: "B" },
	] as const)("stores the randomized $expected variant for a new visitor", async ({
		draw,
		expected,
	}) => {
		vi.spyOn(Math, "random").mockReturnValue(draw);
		vi.spyOn(console, "log").mockImplementation(() => undefined);

		const { result } = renderHook(() => useABTest("pricing"));

		await waitFor(() => expect(result.current).toBe(expected));
		expect(localStorage.getItem("ab_test_pricing")).toBe(expected);
		expect(Math.random).toHaveBeenCalledOnce();
	});
});

describe("useMediaQuery", () => {
	function MediaQueryOutput() {
		return createElement(
			"output",
			null,
			String(useMediaQuery("(min-width: 768px)")),
		);
	}

	it("uses false during server rendering when window is unavailable", () => {
		vi.stubGlobal("window", undefined);
		const html = renderToString(createElement(MediaQueryOutput));

		expect(html).toContain("false");
	});

	it("reads the current match, updates on change and removes its listener", () => {
		let matches = true;
		let callNumber = 0;
		const listeners = new Set<(event: Event) => void>();
		const mediaQueryList = {
			get matches() {
				return matches;
			},
			media: "(min-width: 768px)",
			onchange: null,
			addEventListener: vi.fn(
				(_type: string, listener: (event: Event) => void) => {
					listeners.add(listener);
				},
			),
			removeEventListener: vi.fn(
				(_type: string, listener: (event: Event) => void) => {
					listeners.delete(listener);
				},
			),
		} as unknown as MediaQueryList;
		Object.defineProperty(window, "matchMedia", {
			configurable: true,
			value: vi.fn(() => {
				callNumber += 1;
				if (callNumber > 1) matches = false;
				return mediaQueryList;
			}),
		});

		const { result, unmount } = renderHook(() =>
			useMediaQuery("(min-width: 768px)"),
		);
		expect(result.current).toBe(false);
		act(() => {
			matches = false;
			for (const listener of listeners) {
				listener(new Event("change"));
			}
		});
		expect(result.current).toBe(false);
		unmount();
		expect(mediaQueryList.removeEventListener).toHaveBeenCalledWith(
			"change",
			expect.any(Function),
		);
	});
});

describe("useUserInteraction", () => {
	it("returns false during server rendering when window is unavailable", () => {
		vi.stubGlobal("window", undefined);
		expect(renderToString(createElement(UserInteractionOutput))).toContain(
			"false",
		);
	});

	it.each([
		"scroll",
		"mousemove",
		"touchstart",
		"keydown",
	] as const)("activates on %s and removes all global listeners", (eventName) => {
		const { result, unmount } = renderHook(() => useUserInteraction());
		expect(result.current).toBe(false);
		act(() => window.dispatchEvent(new Event(eventName)));
		expect(result.current).toBe(true);
		act(() => window.dispatchEvent(new Event("mousemove")));
		expect(result.current).toBe(true);
		unmount();
	});

	it("removes listeners when unmounted before any interaction", () => {
		const remove = vi.spyOn(window, "removeEventListener");
		const { unmount } = renderHook(() => useUserInteraction());
		unmount();

		expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
		expect(remove).toHaveBeenCalledWith("mousemove", expect.any(Function));
		expect(remove).toHaveBeenCalledWith("touchstart", expect.any(Function));
		expect(remove).toHaveBeenCalledWith("keydown", expect.any(Function));
	});
});
