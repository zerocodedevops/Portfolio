// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import toast, { Toaster } from "../../src/demo/shims/reactHotToast";

describe("reactHotToast shim — Branch Coverage", () => {
  it("renders Toaster and triggers success, error, loading, and dismiss", () => {
    const { container } = render(<Toaster position="top-right" />);
    expect(container).toBeTruthy();

    const id1 = toast.success("Operación exitosa");
    const id2 = toast.error("Error simulado");
    const id3 = toast.loading("Cargando...");
    expect(id1).toBeTruthy();
    expect(id2).toBeTruthy();
    expect(id3).toBeTruthy();

    toast.dismiss(id1);
    toast.dismiss();
  });
});
