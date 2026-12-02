import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.resetModules();
  localStorage.clear();
});

describe("browser state persistence recovery", () => {
  it("restores a valid cart and clears malformed cart JSON", async () => {
    localStorage.setItem("ecommerce_cart", JSON.stringify([
      { id: 1, title: "Producto", price: 9, image: "/product.webp", quantity: 2 },
    ]));
    vi.resetModules();
    let cart = await import("../cartSlice");
    expect(cart.default(undefined, { type: "unknown" }).items).toEqual([
      { id: 1, title: "Producto", price: 9, image: "/product.webp", quantity: 2 },
    ]);

    localStorage.setItem("ecommerce_cart", "{broken-json");
    vi.resetModules();
    cart = await import("../cartSlice");
    expect(cart.default(undefined, { type: "unknown" }).items).toEqual([]);
    expect(localStorage.getItem("ecommerce_cart")).toBeNull();
  });

  it("keeps cart updates bounded, persists them, and safely ignores unknown item IDs", async () => {
    vi.resetModules();
    const cart = await import("../cartSlice");
    const item = { id: 4, title: "Bolso", price: 10, image: "/bag.webp" };
    let state = cart.default(undefined, cart.addToCart(item));
    state = cart.default(state, cart.addToCart(item));
    expect(state.items[0].quantity).toBe(2);

    state = cart.default(state, cart.updateQuantity({ id: 4, quantity: -3 }));
    expect(state.items).toEqual([]);
    expect(localStorage.getItem("ecommerce_cart")).toBe("[]");
    state = cart.default(state, cart.updateQuantity({ id: 999, quantity: 8 }));
    expect(state.items).toEqual([]);
    state = cart.default(state, cart.removeFromCart(999));
    expect(state.items).toEqual([]);
    expect(cart.default(state, cart.toggleCart()).isOpen).toBe(true);
  });

  it("restores a valid simulated user and clears malformed session JSON", async () => {
    localStorage.setItem("ecommerce_user", JSON.stringify({ username: "saved-user" }));
    vi.resetModules();
    let auth = await import("../authSlice");
    const restored = auth.default(undefined, { type: "unknown" });
    expect(restored).toEqual({ user: { username: "saved-user" }, isAuthenticated: true });

    localStorage.setItem("ecommerce_user", "not-json");
    vi.resetModules();
    auth = await import("../authSlice");
    expect(auth.default(undefined, { type: "unknown" })).toEqual({ user: null, isAuthenticated: false });
    expect(localStorage.getItem("ecommerce_user")).toBeNull();
  });
});
