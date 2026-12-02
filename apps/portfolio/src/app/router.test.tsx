// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "./router";

const routeLinks = [
	["Aviso legal", "/aviso-legal"],
	["Privacidad", "/politica-de-privacidad"],
	["Cookies", "/politica-de-cookies"],
	["Portfolio antiguo", "/portfolio"],
	["Pymes antiguo", "/desarrollo-web-pymes-madrid"],
	["Freelance antiguo", "/disenador-web-freelance-madrid"],
	["Precios antiguos", "/precios-paginas-web"],
	["Zero Vanity", "/proyectos/zerovanity/reservas"],
	["Zero Shop", "/proyectos/zeroshop/catalogo"],
	["Zero Breakdown", "/proyectos/zero-breakdown/demo"],
	["Zero Delay", "/proyectos/zerodelay/"],
	["Zero Chaos", "/proyectos/zero-chaos/"],
	["Crypto", "/proyectos/crypto/dashboard"],
	["Analytics", "/proyectos/analytics/dashboard"],
	["Reformas case study", "/casos-de-exito/reformas-zerochaos"],
	["Moving case study", "/casos-de-exito/mudanzas-zerodelay"],
	["Tech", "/tech"],
	["Blog post", "/blog/article-1"],
	["Unknown route", "/ruta-inexistente"],
] as const;

vi.mock("@/features/home/Home", async () => {
	const React = await import("react");
	const { Link } = await import("react-router-dom");
	return {
		default: () =>
			React.createElement(
				"main",
				null,
				React.createElement("h1", null, "Home route fixture"),
				React.createElement(
					"nav",
					null,
					routeLinks.map(([name, path]) =>
						React.createElement(Link, { key: path, to: path }, name),
					),
				),
			),
	};
});

vi.mock("@zerovanity/routes", () => ({
	default: () => <h1>Zero Vanity route fixture</h1>,
}));
vi.mock("@zerodelay/App", () => ({
	default: () => <h1>Zero Delay route fixture</h1>,
}));
vi.mock("@zero-chaos/routes", () => ({
	default: () => <h1>Zero Chaos route fixture</h1>,
}));
vi.mock("@zeroshop/App", () => ({
	default: () => <h1>Zero Shop route fixture</h1>,
}));
vi.mock("@/features/zero-breakdown/ZeroBreakdownDemo", () => ({
	default: () => <h1>Zero Breakdown route fixture</h1>,
}));
vi.mock("@/features/legal/LegalPages", () => ({
	LegalNoticePage: () => <h1>Legal notice fixture</h1>,
	PrivacyPolicyPage: () => <h1>Privacy policy fixture</h1>,
	CookiesPolicyPage: () => <h1>Cookies policy fixture</h1>,
}));
vi.mock("@/components/ui/PageLoader", () => ({
	PageLoader: ({ text }: { text: string }) => <p>{text}</p>,
}));
vi.mock("@/components/RootErrorPage", () => ({
	RootErrorPage: () => <h1>Route error fixture</h1>,
}));
vi.mock("@/components/common/SEO", () => ({ Seo: () => null }));

beforeEach(() => {
	window.history.pushState({}, "", "/");
	window.dispatchEvent(new PopStateEvent("popstate"));
});

afterEach(cleanup);

describe("Portfolio route table", () => {
	it("renders the index route", async () => {
		render(<Router />);
		expect(
			await screen.findByRole("heading", { name: "Home route fixture" }),
		).toBeVisible();
	});

	it.each([
		["Aviso legal", "Legal notice fixture"],
		["Privacidad", "Privacy policy fixture"],
		["Cookies", "Cookies policy fixture"],
	])("loads the legal page for %s", async (linkName, heading) => {
		render(<Router />);
		fireEvent.click(await screen.findByRole("link", { name: linkName }));
		expect(await screen.findByRole("heading", { name: heading })).toBeVisible();
	});

	it.each([
		["Zero Vanity", "Zero Vanity route fixture"],
		["Zero Shop", "Zero Shop route fixture"],
		["Zero Breakdown", "Zero Breakdown route fixture"],
		["Zero Delay", "Zero Delay route fixture"],
		["Zero Chaos", "Zero Chaos route fixture"],
	])("loads the integrated demo for %s", async (linkName, heading) => {
		render(<Router />);
		fireEvent.click(await screen.findByRole("link", { name: linkName }));
		expect(await screen.findByRole("heading", { name: heading })).toBeVisible();
	});

	it.each([
		["Portfolio antiguo", "/"],
		["Pymes antiguo", "/"],
		["Crypto", "/"],
		["Analytics", "/"],
		["Tech", "/"],
		["Blog post", "/"],
		["Unknown route", "/"],
		["Freelance antiguo", "/#sobre-mi"],
		["Precios antiguos", "/#tarifas"],
		["Reformas case study", "/proyectos/zero-chaos"],
		["Moving case study", "/proyectos/zerodelay"],
	])("redirects %s to its canonical destination", async (linkName, expectedUrl) => {
		render(<Router />);
		fireEvent.click(await screen.findByRole("link", { name: linkName }));
		await waitFor(() =>
			expect(`${window.location.pathname}${window.location.hash}`).toBe(
				expectedUrl,
			),
		);
	});
});
