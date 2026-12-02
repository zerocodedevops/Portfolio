// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { loadGoogleTagManager } from "./gtm";

afterEach(() => {
	document.head.replaceChildren();
	delete window.dataLayer;
});

describe("loadGoogleTagManager", () => {
	it("adds an async container script and initializes the data layer once", () => {
		loadGoogleTagManager();
		loadGoogleTagManager();

		const scripts = document.querySelectorAll(
			'script[data-zerocode-gtm="true"]',
		);
		expect(scripts).toHaveLength(1);
		expect(scripts[0]).toMatchObject({ async: true });
		expect((scripts[0] as HTMLScriptElement).src).toContain(
			"googletagmanager.com/gtm.js?id=GTM-P8CDP9X6",
		);
		expect(window.dataLayer).toHaveLength(1);
		expect(window.dataLayer?.[0]).toMatchObject({ event: "gtm.js" });
	});

	it("reuses a preexisting data layer", () => {
		window.dataLayer = [{ event: "existing" }];

		loadGoogleTagManager();

		expect(window.dataLayer).toHaveLength(2);
		expect(window.dataLayer?.[0]).toEqual({ event: "existing" });
	});
});
