import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n";
import { mockProducts } from "../../data/mockProducts";
import { productsApi } from "../../services/productsApi";
import { store } from "../../store/store";
import CatalogPage from "../CatalogPage";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  return { motion: { div: React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    (allProps, ref) => {
      const motionProps = new Set([
        "initial",
        "animate",
        "exit",
        "transition",
        "whileInView",
        "layout",
      ]);
      const props = Object.fromEntries(
        Object.entries(allProps).filter(([key]) => !motionProps.has(key)),
      ) as React.HTMLAttributes<HTMLDivElement>;
      return <div ref={ref} {...props} />;
    },
  ) } };
});

function renderCatalog() {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes><Route path="/" element={<CatalogPage />} /></Routes>
      </MemoryRouter>
    </Provider>,
  );
}

beforeEach(async () => {
  store.dispatch(productsApi.util.resetApiState());
  await i18n.changeLanguage("es");
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("CatalogPage", () => {
  it("shows loading placeholders then filters products by case-insensitive title and category", async () => {
    renderCatalog();
    expect(document.querySelectorAll(".animate-pulse")).toHaveLength(8);
    expect(await screen.findByRole("heading", { name: mockProducts[0].title })).toBeVisible();

    fireEvent.change(screen.getByPlaceholderText("Buscar productos..."), {
      target: { value: "MOCHILA" },
    });
    expect(screen.getByRole("heading", { name: mockProducts[0].title })).toBeVisible();
    expect(screen.queryByRole("heading", { name: mockProducts[1].title })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "joyeria" } });
    expect(await screen.findByText("No se encontraron productos que coincidan con tu búsqueda.")).toBeVisible();

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "all" } });
    fireEvent.change(screen.getByPlaceholderText("Buscar productos..."), { target: { value: "" } });
    await waitFor(() => expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(mockProducts.length));
  });

  it("announces unsupported voice search and clears the notice after three seconds", async () => {
    vi.useFakeTimers();
    Reflect.deleteProperty(globalThis, "SpeechRecognition");
    Reflect.deleteProperty(globalThis, "webkitSpeechRecognition");
    renderCatalog();
    await act(async () => { await vi.advanceTimersByTimeAsync(800); });

    fireEvent.click(screen.getByTitle("Buscar por voz"));
    expect(screen.getByText("Tu navegador no soporta búsqueda por voz en este entorno.")).toBeVisible();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText("Tu navegador no soporta búsqueda por voz en este entorno.")).not.toBeInTheDocument();
  });

  it("uses speech recognition results, language, errors and end events", async () => {
    const recognitions: Array<{ lang: string; start: ReturnType<typeof vi.fn>; onresult: ((event: Event) => void) | null; onerror: (() => void) | null; onend: (() => void) | null }> = [];
    class Recognition extends EventTarget {
      lang = "";
      start = vi.fn();
      onresult: ((event: Event) => void) | null = null;
      onerror: (() => void) | null = null;
      onend: (() => void) | null = null;
      constructor() { super(); recognitions.push(this); }
    }
    Object.defineProperty(globalThis, "SpeechRecognition", { configurable: true, value: Recognition });
    renderCatalog();
    expect(await screen.findByRole("heading", { name: mockProducts[0].title })).toBeVisible();

    const voiceButton = screen.getByTitle("Buscar por voz");
    fireEvent.click(voiceButton);
    expect(recognitions[0].lang).toBe("es-ES");
    expect(recognitions[0].start).toHaveBeenCalledOnce();
    expect(screen.getByPlaceholderText("Escuchando...")).toBeInTheDocument();

    act(() => recognitions[0].onresult?.({ results: [[{ transcript: "café" }]] } as unknown as Event));
    expect(screen.getByPlaceholderText("Buscar productos...")).toHaveValue("café");
    expect(await screen.findByRole("heading", { name: "Café de Especialidad en Grano - Origen Etiopía 250g" })).toBeVisible();

    fireEvent.change(screen.getByPlaceholderText("Buscar productos..."), { target: { value: "" } });
    fireEvent.click(voiceButton);
    act(() => recognitions[1].onerror?.());
    expect(screen.getByPlaceholderText("Buscar productos...")).toBeInTheDocument();
    fireEvent.click(voiceButton);
    act(() => recognitions[2].onend?.());
    expect(screen.getByPlaceholderText("Buscar productos...")).toBeInTheDocument();
  });
});
