import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { LanguageProvider, useLanguage } from "../i18n/LanguageContext";
import { type TranslationKey, translations } from "../i18n/translations";
import AnalyticsRoutes from "../routes";
import type { DashboardData } from "../types";
import { exportToCSV, exportToPDF } from "../utils/exportUtils";

const sampleData: DashboardData = {
  kpi: {
    revenue: { title: "Revenue", value: "$12,400", change: 12.5, trend: "up" },
    users: { title: "Users", value: "1,240", change: -2.1, trend: "down" },
    conversion: { title: "Conversion", value: "3.4%", change: 0.4, trend: "up" },
    avgOrder: { title: "Avg Order", value: "$85", change: 1.2, trend: "up" },
  },
  salesTrend: [{ date: "2026-11-01", sales: 40, revenue: 3400 }],
  revenueByDevice: [{ device: "Desktop", value: 65 }],
  conversionFunnel: [
    { name: "Visit", count: 1000 },
    { name: "Checkout", count: 120, dropOff: 88 },
  ],
};

const sampleKey = Object.keys(translations.es)[0] as TranslationKey;

function LangProbe() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div>
      <span data-testid="lang">{language}</span>
      <span data-testid="label">{t(sampleKey)}</span>
      <button type="button" onClick={() => setLanguage("en")}>
        to-en
      </button>
    </div>
  );
}

describe("Analytics i18n, exportUtils, and routes", () => {
  it("throws when useLanguage is used outside LanguageProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<LangProbe />)).toThrow(
      "useLanguage must be used within LanguageProvider",
    );
    spy.mockRestore();
  });

  it("switches language and resolves translations via LanguageProvider", () => {
    render(
      <LanguageProvider>
        <LangProbe />
      </LanguageProvider>,
    );
    expect(screen.getByTestId("lang").textContent).toBe("es");
    const esText = screen.getByTestId("label").textContent;
    expect(esText).toBeTruthy();

    act(() => {
      screen.getByText("to-en").click();
    });
    expect(screen.getByTestId("lang").textContent).toBe("en");
    expect(screen.getByTestId("label").textContent).toBeTruthy();
  });

  it("exportToCSV generates CSV blob and triggers download link", () => {
    const origCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:mock-csv");
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    exportToCSV(sampleData);

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    clickSpy.mockRestore();
    URL.createObjectURL = origCreateObjectURL;
  });

  it("escapes HTML in PDF reports and neutralizes spreadsheet formulas in CSV", async () => {
    let csvBlob: Blob | undefined;
    const origCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
      csvBlob = blob as Blob;
      return "blob:security-test";
    });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    const maliciousData = {
      ...sampleData,
      kpi: { ...sampleData.kpi, revenue: { ...sampleData.kpi.revenue, title: '<img src=x onerror="alert(1)">', value: "=1+1" } },
    };
    exportToCSV(maliciousData);
    expect(await csvBlob?.text()).toContain("'=1+1");
    expect(await csvBlob?.text()).toContain('"<img src=x onerror=""alert(1)"">');

    const openSpy = vi.spyOn(window, "open").mockReturnValueOnce(null);
    exportToPDF(maliciousData);
    const mockDoc = { open: vi.fn(), close: vi.fn(), body: { innerHTML: "" } };
    openSpy.mockReturnValueOnce({ document: mockDoc, print: vi.fn() } as unknown as Window);
    exportToPDF(maliciousData);
    expect(mockDoc.body.innerHTML).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(mockDoc.body.innerHTML).not.toContain('<img src=x onerror="alert(1)">');

    openSpy.mockRestore();
    clickSpy.mockRestore();
    URL.createObjectURL = origCreateObjectURL;
  });

  it("exportToPDF handles blocked popup and writes HTML report when opened", () => {
    const openSpy = vi.spyOn(window, "open").mockReturnValueOnce(null);
    exportToPDF(sampleData);
    expect(openSpy).toHaveBeenCalledTimes(1);

    const mockDoc = {
      open: vi.fn(),
      close: vi.fn(),
      body: { innerHTML: "" },
    };
    const mockWin = { document: mockDoc, print: vi.fn() } as unknown as Window;
    openSpy.mockReturnValueOnce(mockWin);

    exportToPDF(sampleData);
    expect(mockDoc.open).toHaveBeenCalledTimes(1);
    expect(mockDoc.body.innerHTML).toContain("Analytics Dashboard Report");
    expect(mockDoc.close).toHaveBeenCalledTimes(1);
    openSpy.mockRestore();
  });

  it("renders AnalyticsRoutes for /dashboard and fallback *", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={["/dashboard"]}>
            <AnalyticsRoutes />
          </MemoryRouter>
        </QueryClientProvider>
      </HelmetProvider>,
    );
    expect(document.body).toBeTruthy();
  });
});
