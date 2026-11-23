// @ts-nocheck
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import toast, { clearAllDemoToasts, Toaster } from "../../src/demo/shims/reactHotToast";

describe("reactHotToast shim — Exhaustive Branch Coverage", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    act(() => {
      clearAllDemoToasts();
    });
  });

  afterEach(() => {
    act(() => {
      clearAllDemoToasts();
    });
    vi.useRealTimers();
  });

  it("renders Toaster and handles info, success, error, loading, update by id, auto-dismiss, and dismiss", () => {
    const { container } = render(<Toaster position="top-right" />);
    expect(container.firstChild).toBeNull();

    let idInfo = "";
    let idSuccess = "";
    let idError = "";
    let idLoading = "";

    act(() => {
      idInfo = toast("Mensaje informativo");
      idSuccess = toast.success("Operación exitosa", { duration: 1000 });
      idError = toast.error("Error simulado");
      idLoading = toast.loading("Cargando...");
    });

    expect(idInfo).toBeTruthy();
    expect(idSuccess).toBeTruthy();
    expect(idError).toBeTruthy();
    expect(idLoading).toBeTruthy();
    expect(screen.getByText("Mensaje informativo")).toBeTruthy();
    expect(screen.getByText("Operación exitosa")).toBeTruthy();
    expect(screen.getByText("Error simulado")).toBeTruthy();
    expect(screen.getByText("Cargando...")).toBeTruthy();

    // Update existing toast by id
    act(() => {
      toast.success("Actualizado", { id: idLoading });
    });
    expect(screen.getByText("Actualizado")).toBeTruthy();
    expect(screen.queryByText("Cargando...")).toBeNull();

    // Auto-dismiss after duration
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Operación exitosa")).toBeNull();

    // Dismiss specific id and dismiss all
    act(() => {
      toast.dismiss(idInfo);
    });
    expect(screen.queryByText("Mensaje informativo")).toBeNull();

    act(() => {
      toast.dismiss();
    });
    expect(container.firstChild).toBeNull();
  });

  it("handles toast.promise for both resolved and rejected promises", async () => {
    render(<Toaster />);

    await act(async () => {
      const result = await toast.promise(Promise.resolve("ok-data"), {
        loading: "Guardando...",
        success: "Guardado",
        error: "Fallo",
      });
      expect(result).toBe("ok-data");
    });
    expect(screen.getByText("Guardado")).toBeTruthy();

    await act(async () => {
      await expect(
        toast.promise(Promise.reject(new Error("boom")), {
          loading: "Procesando...",
          success: "Listo",
          error: "Error al procesar",
        }),
      ).rejects.toThrow("boom");
    });
    expect(screen.getByText("Error al procesar")).toBeTruthy();
  });
});
