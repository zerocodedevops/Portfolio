import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { SERVICE_CATALOG } from "../src/data/services";
import { STYLISTS } from "../src/data/stylists";
import { cn } from "../src/lib/utils";
import { useBookingStore } from "../src/store/useBookingStore";
import { createBooking, getAvailableSlots, getBeforeAndAfterDates } from "../src/features/booking/actions";
import { deleteBooking, getAdminBookings, updateBookingStatus } from "../src/features/admin/actions";
import { getAdminStaff, toggleStaffStatus, updateAvailability } from "../src/features/admin/staffActions";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Landing from "../src/pages/Landing";
import DemoAdminPage from "../src/pages/DemoAdminPage";
import { BookingModal } from "../src/components/BookingModal";

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock("framer-motion", async () => {
  const React = await import("react");
  const Motion = new Proxy({}, { get: (_target, tag: string) => React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ children, ...props }, ref) => React.createElement(tag, { ...props, ref }, children)) });
  return { motion: Motion, AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</> };
});

describe("ZeroVanity Core — Store, Data & Utils", () => {
  it("cn merges class names cleanly", () => {
    expect(cn("px-2", "py-1")).toContain("px-2");
    expect(cn("px-2", ["py-1", false])).toBe("px-2 py-1");
  });

  it("SERVICE_CATALOG and STYLISTS expose valid non-empty catalog data", () => {
    expect(Array.isArray(SERVICE_CATALOG)).toBe(true);
    expect(SERVICE_CATALOG.length).toBeGreaterThan(0);
    expect(Array.isArray(STYLISTS)).toBe(true);
    expect(STYLISTS.length).toBeGreaterThan(0);
  });

  it("useBookingStore initializes and updates booking state", () => {
    useBookingStore.getState().reset();
    useBookingStore.getState().setCategory("color");
    expect(useBookingStore.getState().step).toBe(2);
    expect(useBookingStore.getState().selectedCategory).toBe("color");
    useBookingStore.getState().setService("henna");
    useBookingStore.getState().setStaff("stylist-1");
    const date = new Date("2026-11-23T12:00:00Z");
    useBookingStore.getState().setDate(date);
    expect(useBookingStore.getState()).toMatchObject({ step: 4, serviceId: "henna", staffId: "stylist-1", date });
    useBookingStore.getState().setStep(5);
    expect(useBookingStore.getState().step).toBe(5);
    useBookingStore.getState().reset();
    expect(useBookingStore.getState()).toMatchObject({ step: 1, selectedCategory: null, serviceId: null, staffId: null, date: null });
  });

  it("booking actions return deterministic local simulation shapes", async () => {
    const date = new Date("2026-11-23T12:00:00Z");
    expect(await getBeforeAndAfterDates(date)).toEqual([]);
    await expect(getAvailableSlots(date, "henna")).resolves.toEqual([
      { time: "10:00", available: true }, { time: "11:00", available: true },
      { time: "14:00", available: true }, { time: "16:30", available: true },
    ]);
    const result = await createBooking({ userId: "guest", serviceId: "henna", staffId: "stylist-1", date });
    expect(result.success).toBe(true);
    if (result.success) expect(result.booking).toMatchObject({ userId: "guest", serviceId: "henna", staffId: "stylist-1", date: date.toISOString(), status: "PENDING" });
  });

  it("admin demo actions expose successful local operations and seed catalogues", async () => {
    expect(await getAdminBookings()).toEqual([]);
    expect(await deleteBooking("demo-booking")).toEqual({ success: true });
    expect(await updateBookingStatus("demo-booking", "COMPLETED")).toEqual({ success: true });
    expect(await getAdminStaff()).toHaveLength(2);
    expect(await toggleStaffStatus("stylist-1", false)).toEqual({ success: true });
    expect(await updateAvailability("stylist-1", [])).toEqual({ success: true });
  });

  it("completes the public booking simulation without saving real data", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<MemoryRouter><Landing /></MemoryRouter>);
    fireEvent.click(screen.getAllByRole("button", { name: /Reservar cita/ })[1]);
    expect(screen.getByText(/Datos de ejemplo · no guardados/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Henna raices/ }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    const day = document.querySelector(".custom-scrollbar")?.querySelector("button");
    fireEvent.click(day!);
    await waitFor(() => expect(screen.getByText("Selecciona la Hora")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "10:00" }));
    fireEvent.click(screen.getByRole("button", { name: "Revisar cita" }));
    expect(screen.getByText("Revisa tu cita de demostración")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Finalizar simulación" }));
    expect(screen.getByText("Simulación de reserva finalizada")).toBeInTheDocument();
    expect(screen.getByText(/no se ha creado una cita real ni se han guardado datos/i)).toBeInTheDocument();
  }, 15000);

  it("admin demo changes appointment status, removes appointments and navigates sections", async () => {
    render(<DemoAdminPage />);
    expect(screen.getByText("Lucía Martín")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Confirmar" })[0]);
    await waitFor(() => expect(screen.getAllByText("Confirmada").length).toBeGreaterThan(1));
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);
    expect(screen.queryByText("Lucía Martín")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Servicios" }));
    expect(screen.getByText("COLOR")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Equipo" }));
    expect(screen.getAllByRole("heading").some((heading) => heading.textContent?.includes("Anna"))).toBe(true);
  });

  it("allows service selection to be toggled and keeps next disabled when empty", () => {
    render(<BookingModal onClose={vi.fn()} />);
    const next = screen.getByRole("button", { name: "Siguiente" });
    expect(next).toBeDisabled();

    const henna = screen.getByRole("button", { name: /Henna raices/ });
    fireEvent.click(henna);
    expect(screen.getByText(/1 servicios \(60€/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: /Henna raices/ }));
    expect(screen.getByText(/0 servicios \(0€/i)).toBeInTheDocument();
    expect(next).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "COLOR" }));
    expect(screen.queryByRole("button", { name: /Henna raices/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "COLOR" }));
    expect(screen.getByRole("button", { name: /Henna raices/ })).toBeInTheDocument();
  });

  it("exposes an accessible modal, traps keyboard focus and closes on Escape", () => {
    const onClose = vi.fn();
    render(<BookingModal onClose={onClose} />);

    const dialog = screen.getByRole("dialog", { name: "Reserva tu Cita" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "Cerrar reserva" })).toBeInTheDocument();

    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    expect(first).toBeTruthy();
    expect(last).toBeTruthy();

    last!.focus();
    fireEvent.keyDown(last!, { key: "Tab" });
    expect(document.activeElement).toBe(first);

    first!.focus();
    fireEvent.keyDown(first!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("requires a date and time, preserves them when revising, and completes the simulated booking", () => {
    const onClose = vi.fn();
    render(<BookingModal onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: /Henna raices/ }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.click(screen.getByRole("button", { name: /Anna Garcia/ }));
    expect(screen.getAllByText("Anna Garcia")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    const review = screen.getByRole("button", { name: "Revisar cita" });
    expect(review).toBeDisabled();
    fireEvent.click(document.querySelector(".custom-scrollbar button")!);
    expect(screen.getByRole("button", { name: "Revisar cita" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "10:00" }));
    expect(screen.getByRole("button", { name: "Revisar cita" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Revisar cita" }));
    expect(screen.getByRole("heading", { name: "Revisa tu cita de demostración" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Volver a fecha y hora" }));
    expect(screen.getByRole("button", { name: "10:00" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Revisar cita" }));
    fireEvent.click(screen.getByRole("button", { name: "Finalizar simulación" }));

    expect(screen.getByRole("heading", { name: "Simulación de reserva finalizada" })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
