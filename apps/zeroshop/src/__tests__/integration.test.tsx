import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import AuthModal from "../components/AuthModal";
import i18n from "../i18n";
import { mockProducts } from "../data/mockProducts";
import { clearCart } from "../store/cartSlice";
import { store } from "../store/store";

vi.mock("@stripe/stripe-js", () => ({
  loadStripe: vi.fn(() => Promise.resolve(null)),
}));

vi.mock("@stripe/react-stripe-js", () => ({
  Elements: ({ children }: { children: React.ReactNode }) => children,
  CardElement: () => <div aria-label="Campo de tarjeta simulado" />,
  useElements: () => null,
  useStripe: () => null,
}));

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const MotionDiv = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    (allProps, ref) => {
      const { children, initial, animate, exit, transition, whileInView, layout, ...props } =
        allProps as React.HTMLAttributes<HTMLDivElement> & Record<string, unknown>;
      void initial;
      void animate;
      void exit;
      void transition;
      void whileInView;
      void layout;
      return <div ref={ref} {...props}>{children}</div>;
    },
  );

  return {
    motion: { div: MotionDiv },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

function renderShop(path = "/proyectos/zeroshop/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/proyectos/zeroshop/*"
          element={(
            <Provider store={store}>
              <App />
            </Provider>
          )}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ZeroShop integrated shopping flow", () => {
  beforeEach(async () => {
    localStorage.clear();
    store.dispatch(clearCart());
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    await i18n.changeLanguage("es");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps the dark theme scoped to the shop and lets visitors switch themes", async () => {
    renderShop();
    await screen.findByRole("heading", { name: "Catálogo" });

    const shop = document.getElementById("zeroshop-layout");
    expect(shop).toHaveClass("dark");
    fireEvent.click(screen.getByTitle("Modo Claro"));
    expect(shop).not.toHaveClass("dark");
    fireEvent.click(screen.getByTitle("Modo Oscuro"));
    expect(shop).toHaveClass("dark");
  });

  it("filters the local catalog, adds a product, updates the cart, and reaches the isolated checkout", async () => {
    renderShop();

    const product = mockProducts[0];
    expect(await screen.findByRole("heading", { name: product.title })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Catálogo" })).toBeVisible();

    const category = screen.getByRole("combobox");
    fireEvent.change(category, { target: { value: product.category } });
    await waitFor(() => {
      expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(
        mockProducts.filter((item) => item.category === product.category).length,
      );
    });

    const productLinks = screen.getAllByRole("link", { name: product.title });
    fireEvent.click(productLinks[productLinks.length - 1]);
    expect(await screen.findByRole("heading", { level: 1, name: product.title })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Añadir a la Cesta" }));
    fireEvent.click(screen.getByRole("button", { name: "Abrir cesta (1)" }));
    const cart = await screen.findByRole("heading", { name: "Tu Cesta (1)" });
    expect(cart).toBeVisible();

    const cartPanel = cart.closest("div")?.parentElement;
    expect(cartPanel).not.toBeNull();
    const cartScope = within(cartPanel as HTMLElement);
    fireEvent.click(cartScope.getByRole("button", { name: `Aumentar cantidad de ${product.title}` }));
    expect(cartScope.getByText("2")).toBeVisible();
    expect(JSON.parse(localStorage.getItem("ecommerce_cart") || "[]")).toMatchObject([
      { id: product.id, quantity: 2 },
    ]);

    fireEvent.click(cartScope.getByRole("link", { name: "Tramitar Pedido" }));
    expect(await screen.findByRole("heading", { name: "Resumen del Pedido" })).toBeVisible();
    expect(screen.getAllByText("$179.90")).toHaveLength(2);
    expect(screen.getByText("Powered by Stripe (Test Mode). No se realizará ningún cargo real.")).toBeVisible();
  });

  it("renders the empty cart, supports removal at zero, and closes through labeled controls", async () => {
    renderShop();
    const product = mockProducts[0];
    fireEvent.click(await screen.findByRole("button", { name: `Añadir ${product.title} a la cesta` }));
    fireEvent.click(screen.getByRole("button", { name: "Abrir cesta (1)" }));

    const emptyDescription = screen.queryByText("¡Descubre nuestros productos y empieza a comprar!");
    expect(emptyDescription).toBeNull();
    const cartHeading = await screen.findByRole("heading", { name: "Tu Cesta (1)" });
    const cartPanel = cartHeading.parentElement?.parentElement;
    expect(cartPanel).not.toBeNull();
    const cart = within(cartPanel as HTMLElement);

    fireEvent.click(cart.getByRole("button", { name: `Reducir cantidad de ${product.title}` }));
    expect(await cart.findByRole("heading", { name: "Tu cesta está vacía" })).toBeVisible();
    expect(cart.getByText("¡Descubre nuestros productos y empieza a comprar!")).toBeVisible();
    expect(JSON.parse(localStorage.getItem("ecommerce_cart") || "[]")).toEqual([]);

    fireEvent.click(cart.getByRole("button", { name: "Seguir comprando" }));
    expect(screen.queryByRole("heading", { name: "Tu cesta está vacía" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Abrir cesta" }));
    const openedEmptyCart = await screen.findByRole("heading", { name: "Tu cesta está vacía" });
    const reopenedPanel = within(openedEmptyCart.closest(".fixed.right-0") as HTMLElement);
    fireEvent.click(reopenedPanel.getByRole("button", { name: "Cerrar cesta" }));
    expect(screen.queryByRole("heading", { name: "Tu cesta está vacía" })).toBeNull();
  });

  it("removes an item directly and keeps cart state isolated from another browser tab", async () => {
    renderShop();
    const [product, anotherProduct] = mockProducts;
    fireEvent.click(await screen.findByRole("button", { name: `Añadir ${product.title} a la cesta` }));
    fireEvent.click(screen.getByRole("button", { name: `Añadir ${anotherProduct.title} a la cesta` }));
    fireEvent.click(screen.getByRole("button", { name: "Abrir cesta (2)" }));

    const heading = await screen.findByRole("heading", { name: "Tu Cesta (2)" });
    const cart = within(heading.closest(".fixed.right-0") as HTMLElement);
    fireEvent.click(cart.getByRole("button", { name: `Eliminar ${product.title} de la cesta` }));
    expect(cart.queryByRole("heading", { name: product.title })).toBeNull();
    expect(cart.getByRole("heading", { name: anotherProduct.title })).toBeVisible();
    expect(JSON.parse(localStorage.getItem("ecommerce_cart") || "[]")).toMatchObject([
      { id: anotherProduct.id, quantity: 1 },
    ]);

    window.dispatchEvent(storageEvent("ecommerce_cart", []));
    expect(cart.getByRole("heading", { name: anotherProduct.title })).toBeVisible();
    expect(JSON.parse(localStorage.getItem("ecommerce_cart") || "[]")).toMatchObject([
      { id: anotherProduct.id, quantity: 1 },
    ]);
  });
});

describe("ZeroShop simulated authentication integration", () => {
	beforeEach(() => {
		store.dispatch({ type: "auth/logout" });
	});

	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it("validates required fields and dispatches a clearly simulated login", () => {
		vi.useFakeTimers();
		const onClose = vi.fn();
		render(<Provider store={store}><AuthModal isOpen onClose={onClose} /></Provider>);
		const submit = screen.getByRole("button", { name: /Entrar ahora/ });
		expect(submit).toBeDisabled();
		fireEvent.change(screen.getByLabelText("Usuario"), { target: { value: "demo-user" } });
		expect(submit).toBeDisabled();
		fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "demo-password" } });
		expect(submit).toBeEnabled();
		fireEvent.click(submit);
		expect(screen.getByRole("button", { name: "Procesando..." })).toBeDisabled();
		act(() => vi.advanceTimersByTime(1200));
		expect(store.getState().auth.isAuthenticated).toBe(true);
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("shows the simulated registration notice and closes after its timeout", () => {
		vi.useFakeTimers();
		const onClose = vi.fn();
		render(<Provider store={store}><AuthModal isOpen onClose={onClose} /></Provider>);
		fireEvent.click(screen.getByRole("button", { name: "¿No tienes cuenta? Regístrate" }));
		expect(screen.getByRole("heading", { name: "Crear Cuenta" })).toBeInTheDocument();
		fireEvent.change(screen.getByLabelText("Usuario"), { target: { value: "demo-register" } });
		fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "demo-password" } });
		fireEvent.click(screen.getByRole("button", { name: "Registrarse Gratis" }));
		act(() => vi.advanceTimersByTime(1200));
		expect(screen.getByText("✅ Bienvenido, demo-register. Registro simulado con éxito.")).toBeInTheDocument();
		expect(onClose).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(1800));
		expect(onClose).toHaveBeenCalledOnce();
	});
});

function storageEvent(key: string, value: unknown) {
  return new StorageEvent("storage", { key, newValue: JSON.stringify(value), storageArea: localStorage });
}
