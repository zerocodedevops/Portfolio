// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { FAQSection } from "../../src/core/components/FAQSection";
import { PricingTable } from "../../src/core/components/PricingTable";
import { ProcessSteps } from "../../src/core/components/ProcessSteps";

afterEach(cleanup);

describe("Zero Chaos shared content components", () => {
  it("opens the first FAQ and toggles answers with native keyboard-accessible buttons", async () => {
    const user = userEvent.setup();
    render(<FAQSection items={[
      { question: "¿Cuál es el primer paso?", answer: "Una visita técnica." },
      { question: "¿El presupuesto es cerrado?", answer: "Se detalla antes de empezar." },
    ]} />);

    const first = screen.getByRole("button", { name: "¿Cuál es el primer paso?" });
    const second = screen.getByRole("button", { name: "¿El presupuesto es cerrado?" });
    expect(first.tagName).toBe("BUTTON");
    expect(screen.getByText("Una visita técnica.").parentElement).toHaveClass("max-h-96");
    expect(screen.getByText("Se detalla antes de empezar.").parentElement).toHaveClass("max-h-0");

    second.focus();
    await user.keyboard(" ");
    expect(screen.getByText("Una visita técnica.").parentElement).toHaveClass("max-h-0");
    expect(screen.getByText("Se detalla antes de empezar.").parentElement).toHaveClass("max-h-96");
    fireEvent.click(second);
    expect(screen.getByText("Se detalla antes de empezar.").parentElement).toHaveClass("max-h-0");
  });

  it("renders pricing sections with and without optional descriptions", () => {
    render(<PricingTable prices={[
      { title: "Baños", items: [{ label: "Estándar", price: "Desde 3.200€", description: "Acabados esenciales" }] },
      { title: "Cocinas", items: [{ label: "Premium", price: "Desde 12.000€" }] },
    ]} />);

    expect(screen.getByRole("heading", { name: "Baños" })).toBeInTheDocument();
    expect(screen.getByText("Acabados esenciales")).toBeInTheDocument();
    expect(screen.getByText("Desde 3.200€")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cocinas" })).toBeInTheDocument();
    expect(screen.getByText("Desde 12.000€")).toBeInTheDocument();
  });

  it("renders the five numbered project steps in order", () => {
    const { container } = render(<ProcessSteps />);
    const numbers = Array.from(container.querySelectorAll(".rounded-full"), (node) => node.textContent);

    expect(numbers).toEqual(["01", "02", "03", "04", "05"]);
    expect(screen.getByText("Visita Técnica")).toBeInTheDocument();
    expect(screen.getByText("Entrega e Inspección")).toBeInTheDocument();
  });
});
