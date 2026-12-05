import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n";
import { logout } from "../../store/authSlice";
import { addToCart, clearCart } from "../../store/cartSlice";
import { mockProducts } from "../../data/mockProducts";
import { store } from "../../store/store";
import EcommerceLayout from "../EcommerceLayout";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const div = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ children, ...props }, ref) => <div ref={ref} {...props}>{children}</div>,
  );
  return { motion: { div }, AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</> };
});

function renderLayout() {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<EcommerceLayout />}>
            <Route index element={<h1>Contenido de prueba</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

beforeEach(async () => {
  localStorage.clear();
  store.dispatch(logout());
  store.dispatch(clearCart());
  await i18n.changeLanguage("es");
  document.documentElement.classList.remove("dark");
  vi.spyOn(globalThis, "scrollTo").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("EcommerceLayout", () => {
  it("sets the page title and resets scroll on mount", () => {
    renderLayout();
    expect(document.title).toBe("Catálogo | Zero Shop");
    expect(globalThis.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole("heading", { name: "Contenido de prueba" })).toBeVisible();
  });

  it("switches theme and language", async () => {
    renderLayout();
    fireEvent.click(screen.getByTitle("Modo Oscuro"));
    expect(document.documentElement).toHaveClass("dark");
    fireEvent.click(screen.getByTitle("Modo Claro"));
    expect(document.documentElement).not.toHaveClass("dark");

    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    expect(i18n.language).toBe("en");
    expect(screen.getByRole("button", { name: "EN" })).toHaveClass("bg-indigo-600");
    fireEvent.click(screen.getByRole("button", { name: "ES" }));
    expect(i18n.language).toBe("es");
  });

  it("opens and dismisses the simulated sign-in dialog", async () => {
    renderLayout();
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("heading", { name: "Iniciar Sesión" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "¿No tienes cuenta? Regístrate" }));
    expect(screen.getByRole("heading", { name: "Crear Cuenta" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "¿Ya tienes cuenta? Inicia sesión" }));
    fireEvent.click(document.querySelector(".fixed.inset-0") as HTMLElement);
    expect(screen.queryByRole("heading", { name: "Iniciar Sesión" })).not.toBeInTheDocument();
  });

  it("shows cart quantity, persists login, then clears login on logout", async () => {
    renderLayout();
    act(() => store.dispatch(addToCart({ ...mockProducts[0] })));
    expect(screen.getByRole("button", { name: "Abrir cesta (1)" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByLabelText("Usuario")).toBeVisible();
    vi.useFakeTimers();
    fireEvent.change(screen.getByLabelText("Usuario"), { target: { value: "qa-user" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "demo-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar ahora" }));
    expect(screen.getByRole("button", { name: "Procesando..." })).toBeDisabled();
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText("qa-user")).toBeVisible();
    expect(localStorage.getItem("ecommerce_user")).toContain("qa-user");
    fireEvent.click(screen.getByTitle("Cerrar sesión"));
    expect(screen.getByRole("button", { name: "Entrar" })).toBeVisible();
    expect(localStorage.getItem("ecommerce_user")).toBeNull();
    vi.useRealTimers();
  });
});
