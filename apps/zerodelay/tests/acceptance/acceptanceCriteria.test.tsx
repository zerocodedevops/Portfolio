import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import ZeroDelaySite from "../../src/pages/ZeroDelaySite";

describe("Acceptance criteria — ZeroDelay planner", () => {
  it("GIVEN a visitor without route details WHEN submitting THEN requests the missing origin and sends/stores nothing", async () => {
    const user = userEvent.setup();
    render(<HelmetProvider><ZeroDelaySite /></HelmetProvider>);
    const form = document.querySelector<HTMLFormElement>("#quoteForm")!;
    const origin = form.querySelector<HTMLInputElement>("#origen")!;
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await user.click(screen.getByRole("button", { name: /preparar consulta/i }));

    expect(form.checkValidity()).toBe(false);
    expect(origin.required).toBe(true);
    expect(form.querySelector('[role="status"]')).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    fetchSpy.mockRestore();
  });

  it("GIVEN a visitor with valid route details WHEN requesting a plan THEN shows the local-only notice and resets the form", async () => {
    const user = userEvent.setup();
    render(<HelmetProvider><ZeroDelaySite /></HelmetProvider>);
    const form = document.querySelector<HTMLFormElement>("#quoteForm")!;
    const origin = form.querySelector<HTMLInputElement>("#origen")!;
    const destination = form.querySelector<HTMLInputElement>("#destino")!;
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await user.type(origin, "Madrid");
    await user.type(destination, "Valencia");
    await user.selectOptions(form.querySelector("#tipo_servicio")!, "Traslado de oficina");
    await user.click(screen.getByRole("button", { name: /preparar consulta/i }));

    expect(form.querySelector('[role="status"]')?.textContent).toMatch(/no se ha enviado ni almacenado/i);
    expect(origin).toHaveValue("");
    expect(destination).toHaveValue("");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    fetchSpy.mockRestore();
  });
});
