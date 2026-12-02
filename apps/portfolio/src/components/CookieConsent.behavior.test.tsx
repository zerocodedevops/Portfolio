// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_CONSENT_KEY, saveCookieConsent } from "@/lib/cookieConsent";
import { loadGoogleTagManager } from "@/lib/gtm";
import { CookieConsent, openCookieSettings } from "./CookieConsent";

vi.mock("@/lib/gtm", () => ({ loadGoogleTagManager: vi.fn() }));
const originalLocation = Object.getOwnPropertyDescriptor(window, "location");
const originalCookie = Object.getOwnPropertyDescriptor(document, "cookie");

function seedConsent(analytics: boolean) {
	localStorage.setItem(
		COOKIE_CONSENT_KEY,
		JSON.stringify({
			necessary: true,
			analytics,
			savedAt: "2026-11-25T12:00:00.000Z",
		}),
	);
}

describe("CookieConsent behavior", () => {
	beforeEach(() => {
		localStorage.clear();
		vi.mocked(loadGoogleTagManager).mockReset();
		Object.defineProperty(window, "location", {
			configurable: true,
			value: { hostname: "localhost", href: "/", reload: vi.fn() },
		});
	});
	afterEach(() => {
		cleanup();
		localStorage.clear();
		vi.restoreAllMocks();
		if (originalLocation)
			Object.defineProperty(window, "location", originalLocation);
		if (originalCookie)
			Object.defineProperty(document, "cookie", originalCookie);
		else Reflect.deleteProperty(document, "cookie");
	});

	it("announces the privacy dialog and initially places focus on its first action", () => {
		render(<CookieConsent />);
		const dialog = screen.getByRole("dialog", {
			name: "Privacidad y medición de visitas",
		});
		expect(dialog).toHaveAttribute("aria-modal", "true");
		expect(
			screen.getByRole("heading", { name: "Privacidad y medición de visitas" }),
		).toBeInTheDocument();
		expect(document.activeElement).toBe(
			screen.getByRole("link", { name: "política de cookies" }),
		);
		expect(loadGoogleTagManager).not.toHaveBeenCalled();
		fireEvent.keyDown(dialog, { key: "Escape" });
		expect(screen.getByRole("dialog")).toBeInTheDocument();
	});

	it("mounts safely when the document does not report an active HTMLElement", () => {
		const activeElement = vi
			.spyOn(document, "activeElement", "get")
			.mockReturnValue(null as unknown as Element);
		const view = render(<CookieConsent />);
		expect(view.container.querySelector('[role="dialog"]')).toBeInTheDocument();
		activeElement.mockRestore();
		view.unmount();
	});

	it("opens saved preferences through the public event and permits rejecting them", () => {
		seedConsent(true);
		render(<CookieConsent />);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(loadGoogleTagManager).toHaveBeenCalledOnce();
		act(() => openCookieSettings());
		expect(screen.getByRole("checkbox")).toBeChecked();
		fireEvent.click(
			screen.getByRole("button", { name: "Rechazar opcionales" }),
		);
		expect(
			JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY) ?? "null").analytics,
		).toBe(false);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("traps keyboard focus and lets Escape close settings without dismissing consent", () => {
		render(<CookieConsent />);
		const dialog = screen.getByRole("dialog");
		const firstLink = screen.getByRole("link", { name: "política de cookies" });
		const accept = screen.getByRole("button", { name: "Aceptar medición" });
		firstLink.focus();
		fireEvent.keyDown(dialog, { key: "Tab" });
		expect(document.activeElement).toBe(firstLink);
		fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
		expect(document.activeElement).toBe(accept);
		fireEvent.keyDown(dialog, { key: "Tab" });
		expect(document.activeElement).toBe(firstLink);
		fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
		for (const element of dialog.querySelectorAll("a, button, input"))
			element.remove();
		fireEvent.keyDown(dialog, { key: "Tab" });
		expect(screen.getByRole("dialog")).toBeInTheDocument();
		fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
		expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
		expect(screen.getByRole("dialog")).toBeInTheDocument();
	});

	it("loads analytics only after consent is granted", () => {
		render(<CookieConsent />);
		expect(loadGoogleTagManager).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: "Aceptar medición" }));
		expect(loadGoogleTagManager).toHaveBeenCalledOnce();
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(
			JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY) ?? "null"),
		).toMatchObject({ necessary: true, analytics: true });
	});

	it("clears known analytics cookies and reloads when consent is revoked", () => {
		seedConsent(true);
		const reload = vi.fn();
		Object.defineProperty(window, "location", {
			configurable: true,
			value: { hostname: "www.example.test", reload },
		});
		const cookieText = "_ga=1; _gid=2; _gat=3; _gac_x=4; _gcl_au=5; session=6";
		const cookieWrites: string[] = [];
		Object.defineProperty(document, "cookie", {
			configurable: true,
			get: () => cookieText,
			set: (value: string) => {
				cookieWrites.push(value);
			},
		});
		render(<CookieConsent />);
		act(() => saveCookieConsent(false));
		expect(cookieWrites).toHaveLength(10);
		expect(
			cookieWrites.some((value) => value.includes("domain=.www.example.test")),
		).toBe(true);
		expect(cookieWrites.every((value) => value.includes("Max-Age=0"))).toBe(
			true,
		);
		expect(reload).toHaveBeenCalledOnce();
		expect(loadGoogleTagManager).toHaveBeenCalledOnce();
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("clears cookies without a domain-wide variant on a single-label host", () => {
		seedConsent(true);
		cookieDescriptorForHost("localhost");
		const cookieWrites: string[] = [];
		Object.defineProperty(document, "cookie", {
			configurable: true,
			get: () => "_ga=1; session=2",
			set: (value: string) => {
				cookieWrites.push(value);
			},
		});
		render(<CookieConsent />);
		act(() => saveCookieConsent(false));
		expect(cookieWrites).toHaveLength(1);
		expect(cookieWrites[0]).not.toContain("domain=");
	});
});

function cookieDescriptorForHost(hostname: string) {
	Object.defineProperty(window, "location", {
		configurable: true,
		value: { hostname, href: "/", reload: vi.fn() },
	});
}
