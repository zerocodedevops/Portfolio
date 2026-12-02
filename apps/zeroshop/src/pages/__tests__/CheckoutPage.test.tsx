import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockProducts } from "../../data/mockProducts";
import CheckoutPage from "../CheckoutPage";
import { addToCart, clearCart } from "../../store/cartSlice";
import { store } from "../../store/store";

const stripeHooks = vi.hoisted(() => ({ stripe: null as null | Record<string, never>, elements: null as null | Record<string, never> }));
vi.mock("@stripe/stripe-js", () => ({ loadStripe: vi.fn(() => Promise.resolve(null)) }));
vi.mock("@stripe/react-stripe-js", () => ({
  CardElement: () => <div aria-label="Campo de tarjeta" />,
  Elements: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useElements: () => stripeHooks.elements,
  useStripe: () => stripeHooks.stripe,
}));
vi.mock("framer-motion", async () => {
  const React = await import("react");
  return { motion: { div: React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ children, ...props }, ref) => <div ref={ref} {...props}>{children}</div>) }, AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</> };
});

function renderCheckout() {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/proyectos/zeroshop/checkout"]}>
        <Routes>
          <Route path="/proyectos/zeroshop/checkout" element={<CheckoutPage />} />
          <Route path="/proyectos/zeroshop" element={<h1>Catálogo</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  store.dispatch(clearCart());
  stripeHooks.stripe = null;
  stripeHooks.elements = null;
});

describe("CheckoutPage simulated payment", () => {
  it("explains that checkout cannot proceed with an empty cart", () => {
    renderCheckout();
    expect(screen.getByText("Tu carrito está vacío.")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Pagar/ })).not.toBeInTheDocument();
  });

  it("disables payment until Stripe and Elements are available", () => {
    act(() => store.dispatch(addToCart({ ...mockProducts[0] })));
    renderCheckout();
    expect(screen.getByRole("button", { name: "Pagar $89.95" })).toBeDisabled();
  });

  it("simulates payment, clears the cart, reports success and returns to the catalog", async () => {
    vi.useFakeTimers();
    stripeHooks.stripe = {};
    stripeHooks.elements = {};
    act(() => store.dispatch(addToCart({ ...mockProducts[0] })));
    renderCheckout();
    const pay = screen.getByRole("button", { name: "Pagar $89.95" });
    expect(pay).toBeEnabled();
    fireEvent.click(pay);
    expect(screen.getByRole("button", { name: "Procesando..." })).toBeDisabled();

    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByText("Pago SIMULADO con éxito")).toBeVisible();
    expect(localStorage.getItem("ecommerce_cart")).toBe("[]");

    await act(async () => { await vi.advanceTimersByTimeAsync(2500); });
    expect(screen.getByRole("heading", { name: "Catálogo" })).toBeVisible();
    vi.useRealTimers();
  });
});
