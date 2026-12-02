// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RootErrorPage } from "./RootErrorPage";

const { routeError, isResponse } = vi.hoisted(() => ({
	routeError: { current: null as unknown },
	isResponse: vi.fn((error: unknown) =>
		Boolean(error && typeof error === "object" && "status" in error),
	),
}));
const originalLocation = Object.getOwnPropertyDescriptor(window, "location");

vi.mock("react-router-dom", () => ({
	useRouteError: () => routeError.current,
	isRouteErrorResponse: (error: unknown) => isResponse(error),
}));

describe("RootErrorPage", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		if (originalLocation)
			Object.defineProperty(window, "location", originalLocation);
		routeError.current = null;
		isResponse.mockReset();
		isResponse.mockImplementation((error) =>
			Boolean(error && typeof error === "object" && "status" in error),
		);
	});

	it.each([
		[
			404,
			"Página no encontrada",
			"La página que buscas no existe o ha sido movida.",
		],
		[401, "No autorizado", "No tienes permiso para ver esta sección."],
		[503, "Error 503", "Servicio temporalmente no disponible"],
	])("shows the right message for HTTP %s", (status, title, message) => {
		routeError.current = { status, statusText: message };
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(<RootErrorPage />);
		expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
		expect(screen.getByText(message)).toBeInTheDocument();
	});

	it("uses the generic message when the router response has no status text", () => {
		routeError.current = { status: 500, statusText: "" };
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(<RootErrorPage />);
		expect(
			screen.getByRole("heading", { name: "Error 500" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				"Lo sentimos, ha ocurrido un error inesperado en la navegación.",
			),
		).toBeInTheDocument();
	});

	it("uses the generic navigation message for unknown error values", () => {
		routeError.current = { reason: "unexpected" };
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(<RootErrorPage />);
		expect(
			screen.getByRole("heading", { name: "Algo salió mal" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/error inesperado en la navegación/),
		).toBeInTheDocument();
	});

	it("shows an updated-app message for dynamically loaded chunk failures", () => {
		routeError.current = new Error(
			"Failed to fetch dynamically imported module",
		);
		isResponse.mockReturnValue(false);
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(<RootErrorPage />);
		expect(
			screen.getByRole("heading", { name: "Aplicación desactualizada" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Actualizar Aplicación" }),
		).toBeInTheDocument();
	});

	it("recognizes the ChunkLoadError error name as an outdated application", () => {
		routeError.current = new Error("ChunkLoadError");
		isResponse.mockReturnValue(false);
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(<RootErrorPage />);
		expect(
			screen.getByRole("heading", { name: "Aplicación desactualizada" }),
		).toBeInTheDocument();
	});

	it("retries by reloading the current location", () => {
		routeError.current = new Error("ordinary error");
		isResponse.mockReturnValue(false);
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const reload = vi.fn();
		Object.defineProperty(window, "location", {
			configurable: true,
			value: { reload, href: "/current" },
		});
		render(<RootErrorPage />);
		fireEvent.click(screen.getByRole("button", { name: "Reintentar Carga" }));
		expect(reload).toHaveBeenCalledOnce();
	});

	it("returns to the site root from its home action", () => {
		routeError.current = new Error("ordinary error");
		isResponse.mockReturnValue(false);
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		Object.defineProperty(window, "location", {
			configurable: true,
			value: { href: "/current" },
		});
		render(<RootErrorPage />);
		fireEvent.click(screen.getByRole("button", { name: "Volver al Inicio" }));
		expect(window.location.href).toBe("/");
	});
});
