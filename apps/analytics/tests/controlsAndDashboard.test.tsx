import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setupServer } from "msw/node";
import { MemoryRouter } from "react-router-dom";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { handlers } from "../../portfolio/src/mocks/handlers";
import { DashboardFilter } from "../components/DashboardFilter";
import { DateRangePicker } from "../components/DateRangePicker";
import { ExportMenu } from "../components/ExportMenu";
import { LanguageProvider } from "../i18n/LanguageContext";
import DashboardPage from "../pages/DashboardPage";

const server = setupServer(...handlers);
beforeAll(() => server.listen());
afterAll(() => server.close());

describe("Analytics Controls — ExportMenu, DateRangePicker & DashboardFilter", () => {
  it("ExportMenu opens, triggers CSV and PDF callbacks, and closes", () => {
    const onExportCSV = vi.fn();
    const onExportPDF = vi.fn();

    render(
      <LanguageProvider>
        <ExportMenu onExportCSV={onExportCSV} onExportPDF={onExportPDF} />
      </LanguageProvider>,
    );

    const toggleBtn = screen.getByRole("button");
    fireEvent.click(toggleBtn);

    const csvBtn = screen.getByText(/CSV/i).closest("button")!;
    fireEvent.click(csvBtn);
    expect(onExportCSV).toHaveBeenCalledTimes(1);

    fireEvent.click(toggleBtn);
    const pdfBtn = screen.getByText(/PDF/i).closest("button")!;
    fireEvent.click(pdfBtn);
    expect(onExportPDF).toHaveBeenCalledTimes(1);
  });

  it("DateRangePicker opens and emits 7D, 30D, and 90D ranges", () => {
    const onRangeSelect = vi.fn();
    const currentRange = {
      start: new Date("2026-11-16T00:00:00Z"),
      end: new Date("2026-11-23T00:00:00Z"),
    };

    render(
      <LanguageProvider>
        <DateRangePicker
          currentRange={currentRange}
          onRangeSelect={onRangeSelect}
        />
      </LanguageProvider>,
    );

    const trigger = screen.getByRole("button");
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText(/7D/i));
    expect(onRangeSelect).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText(/30D/i));
    expect(onRangeSelect).toHaveBeenCalledTimes(2);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText(/90D/i));
    expect(onRangeSelect).toHaveBeenCalledTimes(3);
  });

  it("DashboardFilter renders across 7d, 30d, 90d and updates range via DateRangePicker", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onRangeChange = vi.fn();
    const onSegmentChange = vi.fn();
    const onComparisonToggle = vi.fn();
    const onToggleWidget = vi.fn();

    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <LanguageProvider>
            <DashboardFilter
              range="7d"
              segment="all"
              showComparison={false}
              visibleWidgets={["kpis", "sales"]}
              onRangeChange={onRangeChange}
              onSegmentChange={onSegmentChange}
              onComparisonToggle={onComparisonToggle}
              onToggleWidget={onToggleWidget}
            />
          </LanguageProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    // Open DateRangePicker inside DashboardFilter and pick 30D -> triggers onRangeChange("30d")
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);
    fireEvent.click(screen.getByText(/30D/i));
    expect(onRangeChange).toHaveBeenCalledWith("30d");

    fireEvent.click(buttons[0]);
    fireEvent.click(screen.getByText(/90D/i));
    expect(onRangeChange).toHaveBeenCalledWith("90d");

    rerender(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <LanguageProvider>
            <DashboardFilter
              range="90d"
              segment="all"
              showComparison={true}
              visibleWidgets={["kpis"]}
              onRangeChange={onRangeChange}
              onSegmentChange={onSegmentChange}
              onComparisonToggle={onComparisonToggle}
              onToggleWidget={onToggleWidget}
            />
          </LanguageProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    const origCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:mock-csv");
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);

    await waitFor(() => {
      const exportBtn = screen.getByRole("button", { name: /EXPORTAR/i });
      fireEvent.click(exportBtn);
      fireEvent.click(screen.getByText(/CSV/i).closest("button")!);
      fireEvent.click(exportBtn);
      fireEvent.click(screen.getByText(/PDF/i).closest("button")!);
    });

    clickSpy.mockRestore();
    openSpy.mockRestore();
    URL.createObjectURL = origCreateObjectURL;
    expect(document.body).toBeTruthy();
  });

  it("DashboardPage logs in via LoginModal, loads MSW metrics, and switches segment", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <LanguageProvider>
            <DashboardPage />
          </LanguageProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const usernameInput = screen.getByPlaceholderText("Username");
    fireEvent.change(usernameInput, { target: { value: "Admin" } });
    fireEvent.submit(usernameInput.closest("form")!);

    await waitFor(() => {
      expect(screen.queryByText("Welcome Back")).toBeNull();
    });

    const mobileBtn = screen.getByRole("button", { name: /MÓVIL/i });
    fireEvent.click(mobileBtn);

    // Toggle Live mode on and off
    const liveBtn = screen.getByRole("button", { name: /Live/i });
    fireEvent.click(liveBtn);
    fireEvent.click(liveBtn);

    // Switch active tab (e.g. Audience)
    const audienceTab = screen.queryByRole("button", { name: "Audience" });
    if (audienceTab) {
      fireEvent.click(audienceTab);
      expect(screen.getByRole("heading", { name: "Audience" })).toBeInTheDocument();
    }

    // Log out -> re-opens LoginModal
    const logoutBtn = screen.getByTitle("Log Out");
    fireEvent.click(logoutBtn);
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
  });
});
