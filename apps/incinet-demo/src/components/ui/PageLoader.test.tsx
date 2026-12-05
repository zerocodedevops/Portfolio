import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageLoader } from "./PageLoader";

describe("PageLoader", () => {
  it("renderiza el texto de carga", () => {
    render(<PageLoader />);
    expect(screen.getByText(/cargando/i)).toBeInTheDocument();
  });

  it("renderiza el spinner giratorio", () => {
    const { container } = render(<PageLoader />);
    const spinner = container.querySelector(".animate-spin");
    expect(spinner).toBeTruthy();
  });

  it("ocupa al menos el viewport completo (min-h-screen)", () => {
    const { container } = render(<PageLoader />);
    const root = container.firstChild as HTMLElement;
    expect(root.className).toContain("min-h-screen");
  });
});
