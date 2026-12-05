import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("renderiza el texto de los children", () => {
    render(<Button>Guardar</Button>);
    expect(screen.getByRole("button", { name: /guardar/i })).toBeInTheDocument();
  });

  it("aplica variante primary por defecto", () => {
    render(<Button>Texto</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-[#3B82C4]");
  });

  it("aplica variante danger correctamente", () => {
    render(<Button variant="danger">Eliminar</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("text-[#DC4C3E]");
  });

  it("aplica variante secondary correctamente", () => {
    render(<Button variant="secondary">Secundario</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-[#252830]");
  });

  it("aplica variante ghost correctamente", () => {
    render(<Button variant="ghost">Ghost</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-transparent");
  });

  it("aplica size sm correctamente", () => {
    render(<Button size="sm">Pequeño</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("px-2.5");
  });

  it("aplica size lg correctamente", () => {
    render(<Button size="lg">Grande</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("px-6");
  });

  it("muestra spinner y deshabilita cuando isLoading=true", () => {
    render(<Button isLoading>Cargando</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    // El spinner es el SVG de Loader2
    expect(btn.querySelector("svg")).toBeTruthy();
  });

  it("respeta disabled nativo", () => {
    render(<Button disabled>Desactivado</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("llama onClick cuando se hace clic", () => {
    const handler = vi.fn();
    render(<Button onClick={handler}>Clic</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("no llama onClick cuando está deshabilitado", () => {
    const handler = vi.fn();
    render(<Button disabled onClick={handler}>Clic</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(handler).not.toHaveBeenCalled();
  });

  it("acepta className personalizado", () => {
    render(<Button className="mi-clase">Btn</Button>);
    expect(screen.getByRole("button").className).toContain("mi-clase");
  });
});
