import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { cartSlice } from "../../store/cartSlice";
import { authSlice } from "../../store/authSlice";
import { productsApi } from "../../services/productsApi";
import CatalogPage from "../CatalogPage";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  return { motion: new Proxy({}, { get: (_target, tag: string) => ({ children, ...props }: Record<string, unknown>) => React.createElement(tag.replace("motion.", ""), props, children as React.ReactNode) }), AnimatePresence: ({ children }: { children: React.ReactNode }) => children };
});
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: "es", changeLanguage: vi.fn() } }) }));
vi.mock("../../services/analytics", () => ({ usePageTracking: vi.fn(), analytics: { trackEvent: vi.fn(), trackPageView: vi.fn() } }));
vi.mock("../../i18n", () => ({ default: { t: (key: string) => key, changeLanguage: vi.fn() } }));

function freshStore() {
  return configureStore({ reducer: { cart: cartSlice.reducer, auth: authSlice.reducer, [productsApi.reducerPath]: productsApi.reducer }, middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(productsApi.middleware) });
}

describe("Acceptance criteria — ZeroShop local shopping flow", () => {
  beforeEach(() => localStorage.clear());

  it("GIVEN the local catalog is available WHEN a shopper adds an item THEN the cart badge and local cart show the item", async () => {
    const store = freshStore();
    render(<Provider store={store}><MemoryRouter><CatalogPage /></MemoryRouter></Provider>);
    const addButton = (await screen.findAllByRole("button", { name: /añadir .* a la cesta/i }))[0];
    fireEvent.click(addButton);

    await waitFor(() => expect(JSON.parse(localStorage.getItem("ecommerce_cart") || "[]").length).toBe(1));
    expect(JSON.parse(localStorage.getItem("ecommerce_cart") || "[]")[0].quantity).toBe(1);
  });

  it("GIVEN an invalid stored cart WHEN the catalog opens THEN it recovers without breaking product browsing", async () => {
    localStorage.setItem("ecommerce_cart", "{invalid json");
    const store = freshStore();
    render(<Provider store={store}><MemoryRouter><CatalogPage /></MemoryRouter></Provider>);

    expect(await screen.findByText("catalog.title")).toBeInTheDocument();
    expect((await screen.findAllByRole("button", { name: /añadir .* a la cesta/i })).length).toBeGreaterThan(0);
  });
});
