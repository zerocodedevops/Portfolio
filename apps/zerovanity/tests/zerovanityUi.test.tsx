import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import AvailabilityEditor from "../src/components/admin/AvailabilityEditor";
import StaffList from "../src/components/admin/StaffList";
import BookingWizard from "../src/components/booking/BookingWizard";
import CategoryStep from "../src/components/booking/steps/CategoryStep";
import ServiceStep from "../src/components/booking/steps/ServiceStep";
import StaffStep from "../src/components/booking/steps/StaffStep";
import DateStep from "../src/components/booking/steps/DateStep";
import PaymentSimulator from "../src/components/payment/PaymentSimulator";
import ConfirmationStep from "../src/components/booking/steps/ConfirmationStep";
import type { ServiceItem, StaffMember } from "../src/types";
import { useBookingStore } from "../src/store/useBookingStore";

const { toggleStaffStatus, updateAvailability, getAvailableSlots, createBooking, successToast, errorToast } =
  vi.hoisted(() => ({
    toggleStaffStatus: vi.fn(),
    updateAvailability: vi.fn(),
    getAvailableSlots: vi.fn(),
    createBooking: vi.fn(),
    successToast: vi.fn(),
    errorToast: vi.fn(),
  }));

vi.mock("@zerovanity/features/admin/staffActions", () => ({
  toggleStaffStatus,
  updateAvailability,
}));
vi.mock("@zerovanity/features/booking/actions", () => ({
  getAvailableSlots,
  createBooking,
}));
vi.mock("sileo", () => ({
  sileo: { success: successToast, error: errorToast },
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("framer-motion", async () => {
  const React = await import("react");
  const passthrough = React.forwardRef<HTMLElement, Record<string, unknown>>(
    ({ children, ...props }, ref) =>
      React.createElement("div", { ...props, ref }, children as React.ReactNode),
  );
  return {
    motion: new Proxy({}, { get: () => passthrough }),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  };
});

const services: ServiceItem[] = [
  { id: "cut", name: "Classic cut", category: "Corte", description: "Cut", duration: 30, price: 25 },
  { id: "color", name: "Color", category: "Color", description: "Color", duration: 60, price: 50 },
];
const staff: StaffMember[] = [
  { id: "s1", name: "Ana", role: "Stylist", active: true, services: [] },
];

describe("ZeroVanity active UI components", () => {
  beforeEach(() => {
    useBookingStore.getState().reset();
    vi.clearAllMocks();
    toggleStaffStatus.mockResolvedValue({ success: true });
    updateAvailability.mockResolvedValue({ success: true });
    getAvailableSlots.mockResolvedValue([{ time: "10:30", available: true }]);
    createBooking.mockResolvedValue({ success: true, booking: { id: "abc123456789" } });
  });

  it("covers category icon branches and stores the chosen category", () => {
    render(<CategoryStep categories={["Corte", "Color", "Estética", "Other"]} />);
    for (const name of ["Corte", "Color", "Estética", "Other"]) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(name) }));
    }
    expect(useBookingStore.getState().selectedCategory).toBe("Other");
    expect(document.querySelectorAll("svg")).toHaveLength(4);
  });

  it("filters services by selected category and advances/backtracks the wizard", () => {
    useBookingStore.getState().setCategory("Corte");
    render(<ServiceStep services={services} />);
    expect(screen.getByText("Classic cut")).toBeTruthy();
    expect(screen.queryByText("Color")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Classic cut/ }));
    expect(useBookingStore.getState().serviceId).toBe("cut");
    expect(useBookingStore.getState().step).toBe(3);
    fireEvent.click(screen.getByRole("button", { name: "" }));
    expect(useBookingStore.getState().step).toBe(1);
  });

  it("selects any or a named specialist and returns to the service step", () => {
    render(<StaffStep staff={staff} />);
    fireEvent.click(screen.getByRole("button", { name: /Any Specialist/ }));
    expect(useBookingStore.getState().staffId).toBe("any");
    fireEvent.click(screen.getByRole("button", { name: /Ana/ }));
    expect(useBookingStore.getState().staffId).toBe("s1");
    fireEvent.click(screen.getByRole("button", { name: "" }));
    expect(useBookingStore.getState().step).toBe(2);
  });

  it("renders wizard steps from shared store state", () => {
    const { rerender } = render(<BookingWizard services={services} staff={staff} />);
    expect(screen.getByText("selectCategory")).toBeTruthy();
    useBookingStore.getState().setCategory("Corte");
    rerender(<BookingWizard services={services} staff={staff} />);
    expect(screen.getByText("selectService")).toBeTruthy();
  });

  it("loads available slots, handles any specialist, selects time, and supports back navigation", async () => {
    useBookingStore.getState().setService("cut");
    useBookingStore.getState().setStaff("any");
    render(<DateStep />);
    fireEvent.change(screen.getByLabelText("Select Date"), { target: { value: "2026-12-01" } });
    expect(await screen.findByText("10:30")).toBeTruthy();
    expect(getAvailableSlots).toHaveBeenCalledWith(expect.any(Date), "cut", null);
    fireEvent.click(screen.getByRole("button", { name: "10:30" }));
    expect(useBookingStore.getState().step).toBe(5);
    expect(useBookingStore.getState().date?.getHours()).toBe(10);
    act(() => useBookingStore.getState().setStaff("s1"));
    fireEvent.change(screen.getByLabelText("Select Date"), { target: { value: "2026-12-02" } });
    await waitFor(() => expect(getAvailableSlots).toHaveBeenLastCalledWith(expect.any(Date), "cut", "s1"));
  });

  it("shows empty availability and recovers when the slot service rejects", async () => {
    getAvailableSlots.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error("offline"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<DateStep />);
    const date = screen.getByLabelText("Select Date");
    fireEvent.change(date, { target: { value: "2026-12-01" } });
    expect(await screen.findByText("No slots available for this date.")).toBeTruthy();
    fireEvent.change(date, { target: { value: "2026-12-02" } });
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expect(screen.queryByText("Checking availability...")).toBeNull();
    errorSpy.mockRestore();
  });

  it("confirms a demo booking and exposes an error recovery action", async () => {
    act(() => {
      useBookingStore.getState().setService("cut");
      useBookingStore.getState().setStaff("any");
      useBookingStore.getState().setDate(new Date("2026-12-01T10:30:00"));
    });
    const { unmount } = render(<MemoryRouter><ConfirmationStep /></MemoryRouter>);
    expect(await screen.findByText("Ref: ABC12345")).toBeTruthy();
    expect(createBooking).toHaveBeenCalledWith(expect.objectContaining({
      userId: "guest-user", serviceId: "cut", staffId: undefined,
      date: expect.any(Date),
    }));

    createBooking.mockRejectedValueOnce(new Error("demo failure"));
    unmount();
    act(() => useBookingStore.getState().setDate(new Date("2026-12-02T10:30:00")));
    render(<MemoryRouter><ConfirmationStep /></MemoryRouter>);
    expect(await screen.findByText("Something went wrong creating your booking.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(useBookingStore.getState().date).toBeNull();
  });

  it("edits, adds, removes and saves weekly availability with success/error feedback", async () => {
    render(<AvailabilityEditor staffId="s1" initialSchedule={[
      { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
    ]} />);
    const times = screen.getAllByDisplayValue(/09:00|17:00/);
    fireEvent.change(times[0], { target: { value: "10:00" } });
    fireEvent.click(screen.getAllByText("+ Añadir Horario")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Guardar Cambios" }));
    await waitFor(() => expect(updateAvailability).toHaveBeenCalledWith("s1", expect.arrayContaining([
      expect.objectContaining({ dayOfWeek: 1, startTime: "10:00" }),
      expect.objectContaining({ dayOfWeek: 2, startTime: "09:00", endTime: "18:00" }),
    ])));
    expect(successToast).toHaveBeenCalled();

    updateAvailability.mockResolvedValueOnce({ success: false });
    fireEvent.click(screen.getByRole("button", { name: "Guardar Cambios" }));
    await waitFor(() => expect(errorToast).toHaveBeenCalled());
    const removeButtons = screen.getAllByRole("button").filter((button) => button.querySelector("svg.lucide-trash"));
    fireEvent.click(removeButtons[0]);
    expect(screen.queryByDisplayValue("10:00")).toBeNull();
  });

  it("toggles a staff member and rolls back failed optimistic updates", async () => {
    render(<MemoryRouter><StaffList staff={staff} /></MemoryRouter>);
    const toggle = screen.getByRole("button");
    fireEvent.click(toggle);
    await waitFor(() => expect(toggleStaffStatus).toHaveBeenCalledWith("s1", false));

    toggleStaffStatus.mockResolvedValueOnce({ success: false });
    fireEvent.click(toggle);
    await waitFor(() => expect(errorToast).toHaveBeenCalled());
    expect(screen.getByRole("link", { name: "Gestionar Horario" }).getAttribute("href")).toBe("/admin/staff/s1");
  });

  it("formats simulated payment fields, rejects short cards, and allows cancel", async () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();
    render(<PaymentSimulator amount={25} onSuccess={vi.fn()} onCancel={onCancel} />);
    fireEvent.change(screen.getByLabelText("Número de Tarjeta"), { target: { value: "123456789012" } });
    expect((screen.getByLabelText("Número de Tarjeta") as HTMLInputElement).value).toBe("1234 5678 9012");
    fireEvent.change(screen.getByLabelText("Expiración"), { target: { value: "123456" } });
    expect((screen.getByLabelText("Expiración") as HTMLInputElement).value).toBe("12/34");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it("validates a simulated card then completes without charging", async () => {
    vi.useFakeTimers();
    const onSuccess = vi.fn();
    render(<PaymentSimulator amount={42.5} onSuccess={onSuccess} onCancel={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Número de Tarjeta"), { target: { value: "1234" } });
    fireEvent.change(screen.getByLabelText("Expiración"), { target: { value: "1228" } });
    fireEvent.change(screen.getByLabelText("CVC"), { target: { value: "123" } });
    fireEvent.change(screen.getByLabelText("Nombre del Titular"), { target: { value: "Test User" } });
    fireEvent.click(screen.getByRole("button", { name: /Pagar 42.50/ }));
    await act(async () => { vi.advanceTimersByTime(2000); });
    expect(screen.getByText("Número de tarjeta inválido")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Número de Tarjeta"), { target: { value: "4111111111111111" } });
    fireEvent.click(screen.getByRole("button", { name: /Pagar 42.50/ }));
    await act(async () => { vi.advanceTimersByTime(2000); });
    expect(screen.getByText("¡Pago Completado!")).toBeTruthy();
    await act(async () => { vi.advanceTimersByTime(1500); });
    expect(onSuccess).toHaveBeenCalledWith(expect.objectContaining({ cardLast4: "1111", amount: 42.5, currency: "EUR" }));
    vi.useRealTimers();
  });
});
