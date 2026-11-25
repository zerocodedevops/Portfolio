import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import Providers from "../src/components/providers";
import App from "../src/App";
import Login from "../src/pages/auth/Login";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../src/components/ui/card";
import { Input } from "../src/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/ui/select";
import { BookingService } from "../src/services/mockData";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}</output>;
}

describe("ZeroVanity supporting active UI", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  it("keeps the query provider mounted while preserving child content", () => {
    render(<Providers><div>Provider child</div></Providers>);
    expect(screen.getByText("Provider child")).toBeTruthy();
  });

  it("routes the integrated demo to the public page, admin, and fallback", async () => {
    window.history.pushState({}, "", "/proyectos/zerovanity/admin");
    const { unmount } = render(<App />);
    expect(await screen.findByText("Lucía Martín")).toBeTruthy();
    unmount();

    window.history.pushState({}, "", "/unknown-demo-path");
    render(<App />);
    await waitFor(() => expect(window.location.pathname).toBe("/proyectos/zerovanity/"));
  });

  it("submits the demo login form through the router", async () => {
    render(<MemoryRouter initialEntries={["/login"]}><LocationProbe /><Login /></MemoryRouter>);
    fireEvent.change(screen.getByPlaceholderText("Correo electrónico"), { target: { value: "demo@example.test" } });
    fireEvent.change(screen.getByPlaceholderText("Contraseña"), { target: { value: "demo" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await waitFor(() => expect(screen.getByTestId("location").textContent).toBe("/admin/dashboard"));
  });

  it("renders forwarded card primitives and input attributes", () => {
    render(<Card data-testid="card"><CardHeader><CardTitle>Panel</CardTitle><CardDescription>Resumen</CardDescription></CardHeader><CardContent>Contenido</CardContent><CardFooter>Acciones</CardFooter></Card>);
    expect(screen.getByTestId("card").className).toContain("rounded-lg");
    expect(screen.getByRole("heading", { name: "Panel" }).className).toContain("text-2xl");
    expect(screen.getByText("Resumen")).toBeTruthy();
    expect(screen.getByText("Contenido")).toBeTruthy();
    expect(screen.getByText("Acciones")).toBeTruthy();
    render(<Input aria-label="Dato" type="email" className="custom" />);
    expect(screen.getByLabelText("Dato").className).toContain("custom");
  });

  it("opens and selects an accessible Radix select option", async () => {
    render(<Select defaultValue="one"><SelectTrigger aria-label="Opción"><SelectValue placeholder="Elige" /></SelectTrigger><SelectContent><SelectItem value="one">Uno</SelectItem><SelectItem value="two">Dos</SelectItem></SelectContent></Select>);
    fireEvent.click(screen.getByRole("combobox", { name: "Opción" }));
    fireEvent.click(await screen.findByRole("option", { name: "Dos" }));
    expect(screen.getByRole("combobox", { name: "Opción" }).textContent).toContain("Dos");
  });

  it("covers the leftover booking data service success and not-found paths", async () => {
    vi.useFakeTimers();
    const advance = async <T,>(promise: Promise<T>) => {
      await vi.advanceTimersByTimeAsync(500);
      return promise;
    };
    const initial = await advance(BookingService.getAdminBookings());
    expect(initial).toHaveLength(3);
    expect(await BookingService.getFormData()).toMatchObject({ staff: expect.any(Array), services: expect.any(Array) });
    expect(await advance(BookingService.updateBookingStatus("missing", "CANCELLED"))).toMatchObject({ success: false });
    expect(await advance(BookingService.updateBookingDetails("missing", { date: new Date() }))).toMatchObject({ success: false });
    expect(await advance(BookingService.updateBookingDetails("1", { date: new Date("2026-12-05T12:00:00Z") }))).toMatchObject({ success: true });
    expect(await advance(BookingService.deleteBooking("1"))).toMatchObject({ success: true });
    expect(await advance(BookingService.getAdminBookings())).toHaveLength(2);
    vi.useRealTimers();
  });
});
