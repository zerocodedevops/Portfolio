// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

function Broken({ message }: { message: string }): never {
	throw new Error(message);
}

describe("ErrorBoundary", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("shows the regular recovery message when a child throws", () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(
			<ErrorBoundary>
				<Broken message="render failed" />
			</ErrorBoundary>,
		);
		expect(
			screen.getByRole("heading", { name: "Algo salió mal" }),
		).toBeInTheDocument();
		expect(screen.getByText(/error inesperado/)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /Actualizar Aplicación/ }),
		).toBeInTheDocument();
		expect(screen.queryByText("render failed")).not.toBeInTheDocument();
	});

	it.each([
		"fetch failed",
		"ChunkLoadError",
	])("shows the update message for chunk error: %s", (message) => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		render(
			<ErrorBoundary>
				<Broken message={message} />
			</ErrorBoundary>,
		);
		expect(
			screen.getByRole("heading", { name: "Nueva versión disponible" }),
		).toBeInTheDocument();
		expect(screen.getByText(/actualizado la aplicación/)).toBeInTheDocument();
	});

	it("reloads the page when the user requests an update", () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const reload = vi.fn();
		vi.stubGlobal("location", { reload });
		render(
			<ErrorBoundary>
				<Broken message="ChunkLoadError" />
			</ErrorBoundary>,
		);
		fireEvent.click(
			screen.getByRole("button", { name: /Actualizar Aplicación/ }),
		);
		expect(reload).toHaveBeenCalledOnce();
	});
});
