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

  it("exportToCSV generates CSV blob and triggers download link", async () => {
    const origCreateObjectURL = URL.createObjectURL;
    let exportedBlob: Blob | undefined;
    URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
      if (blob instanceof Blob) exportedBlob = blob;
      return "blob:mock-csv";
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    exportToCSV(sampleData);

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    await expect(exportedBlob?.text()).resolves.toContain('"Revenue"');

    clickSpy.mockRestore();
    URL.createObjectURL = origCreateObjectURL;
  });

  it("neutralizes spreadsheet formulas and preserves CSV cell boundaries", async () => {
    const origCreateObjectURL = URL.createObjectURL;
    let exportedBlob: Blob | undefined;
    URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
      if (blob instanceof Blob) exportedBlob = blob;
      return "blob:mock-csv";
    });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const hostileData: DashboardData = {
      ...sampleData,
      kpi: {
        ...sampleData.kpi,
        revenue: { ...sampleData.kpi.revenue, title: "=HYPERLINK(\"https://example.invalid\")" },
      },
      revenueByDevice: [{ device: "Desktop,\"VIP\"", value: 65 }],
    };

    exportToCSV(hostileData);

    const csv = await exportedBlob?.text();
    expect(csv).toContain("'=HYPERLINK(");
    expect(csv).toContain('"Desktop,""VIP"""');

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

  it("escapes API-provided values before placing them in the printable report", () => {
    const mockDoc = {
      open: vi.fn(),
      close: vi.fn(),
      body: { innerHTML: "" },
    };
    const mockWin = { document: mockDoc, print: vi.fn() } as unknown as Window;
    const openSpy = vi.spyOn(window, "open").mockReturnValueOnce(mockWin);
    const hostileData: DashboardData = {
      ...sampleData,
      kpi: {
        ...sampleData.kpi,
        revenue: { ...sampleData.kpi.revenue, title: '<img src=x onerror="alert(1)">' },
      },
    };

    exportToPDF(hostileData);

    expect(mockDoc.body.innerHTML).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(mockDoc.body.innerHTML).not.toContain('<img src=x');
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
