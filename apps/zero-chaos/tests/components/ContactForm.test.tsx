// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { ContactForm } from "../../src/core/components/ContactForm";

afterEach(cleanup);

describe("Zero Chaos demo contact form", () => {
  it("announces invalid name and phone fields accessibly and blocks completion", async () => {
    render(<ContactForm />);

    fireEvent.click(screen.getByRole("button", { name: "Solicitar presupuesto" }));

    expect(await screen.findByText("El nombre es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("El teléfono no es válido")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre completo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Teléfono de contacto")).toHaveAttribute("aria-describedby", "telefono-error");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows an explicit simulation confirmation and resets valid fields", async () => {
    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Ada Lovelace" } });
    fireEvent.change(screen.getByLabelText("Teléfono de contacto"), { target: { value: "+34 600 123 456" } });
    fireEvent.change(screen.getByLabelText("Tipo de reforma"), { target: { value: "cocina" } });
    fireEvent.submit(screen.getByRole("button", { name: "Solicitar presupuesto" }).closest("form")!);

    expect(await screen.findByRole("status")).toHaveTextContent("No se ha enviado ni almacenado ningún dato");
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("");
    expect(screen.getByLabelText("Teléfono de contacto")).toHaveValue("");
    expect(screen.getByLabelText("Tipo de reforma")).toHaveValue("integral");
  });
});
