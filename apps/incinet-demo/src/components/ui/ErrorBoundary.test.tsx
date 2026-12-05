import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ErrorBoundary } from "./ErrorBoundary";

// Componente que lanza un error para testing
function ThrowError({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error("Error de prueba del test");
  return <div>Contenido normal</div>;
}

describe("ErrorBoundary", () => {
  // Suprimir los console.error de React durante estas pruebas
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza los children cuando no hay error", () => {
    render(
      <ErrorBoundary>
        <div>Contenido OK</div>
      </ErrorBoundary>
    );
    expect(screen.getByText("Contenido OK")).toBeInTheDocument();
  });

  it("muestra el fallback cuando el child lanza un error", () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );
    expect(screen.getByText(/ha ocurrido un error/i)).toBeInTheDocument();
  });

  it("muestra el mensaje del error capturado", () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );
    expect(screen.getByText("Error de prueba del test")).toBeInTheDocument();
  });

  it("muestra el fallbackTitle personalizado", () => {
    render(
      <ErrorBoundary fallbackTitle="Módulo de mapa no disponible">
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );
    expect(screen.getByText("Módulo de mapa no disponible")).toBeInTheDocument();
  });

  it("muestra los botones de acción en el fallback", () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );
    expect(screen.getByRole("button", { name: /volver al inicio/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /recargar/i })).toBeInTheDocument();
  });

  it("el botón Recargar llama a window.location.reload", () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock, href: "" },
    });

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );
    fireEvent.click(screen.getByRole("button", { name: /recargar/i }));
    expect(reloadMock).toHaveBeenCalledTimes(1);
  });
});
