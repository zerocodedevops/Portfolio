import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TechnicalConversionPieChart } from "../components/TechnicalConversionPieChart";
import { TechnicalKPICard } from "../components/TechnicalKPICard";
import { TechnicalKPIStats } from "../components/TechnicalKPIStats";
import { TechnicalRevenueBarChart } from "../components/TechnicalRevenueBarChart";
import { TechnicalSalesLineChart } from "../components/TechnicalSalesLineChart";
import { LanguageProvider } from "../i18n/LanguageContext";

describe("Analytics Technical Theme Components — Render & Data Coverage", () => {
  it("renders TechnicalKPIStats and TechnicalKPICard in loading and data states", () => {
    const kpis = {
      revenue: { title: "Revenue", value: "$15,000", change: 14, trend: "up" as const },
      users: { title: "Users", value: "900", change: -3, trend: "down" as const },
    };

    const { rerender } = render(
      <LanguageProvider>
        <TechnicalKPIStats kpis={{}} isLoading={true} />
        <TechnicalKPICard kpi={kpis.revenue} isLoading={true} index={0} />
      </LanguageProvider>,
    );
    expect(document.getElementsByClassName("animate-pulse")).toHaveLength(5);
    expect(screen.queryByText("Revenue")).not.toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <TechnicalKPIStats kpis={kpis} isLoading={false} />
        <TechnicalKPICard kpi={kpis.revenue} isLoading={false} index={0} />
      </LanguageProvider>,
    );
    expect(screen.getAllByText("Revenue").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$15,000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("14%")).toHaveLength(2);
    expect(screen.getByText("3%")).toBeInTheDocument();
    expect(document.querySelectorAll(".animate-pulse.space-y-3")).toHaveLength(0);
  });

  it("renders TechnicalConversionPieChart, TechnicalRevenueBarChart, and TechnicalSalesLineChart", () => {
    const onSliceClick = vi.fn();
    const onBarClick = vi.fn();
    const onPointClick = vi.fn();
    const { rerender } = render(
      <LanguageProvider>
        <TechnicalConversionPieChart data={[]} isLoading={true} onSliceClick={onSliceClick} />
        <TechnicalRevenueBarChart data={[]} isLoading={true} />
        <TechnicalSalesLineChart data={[]} isLoading={true} />
      </LanguageProvider>,
    );
    expect(document.getElementsByClassName("animate-pulse")).toHaveLength(3);
    expect(screen.queryByRole("heading", { name: "DISTRIBUCIÓN POR DISPOSITIVO" })).not.toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <TechnicalConversionPieChart
          data={[
            { device: "Desktop", value: 60 },
            { device: "Mobile", value: 40 },
          ]}
          isLoading={false}
          onSliceClick={onSliceClick}
        />
        <TechnicalRevenueBarChart
          data={[
            { name: "Visit", count: 1000, dropOff: 30 },
            { name: "Signup", count: 700, dropOff: 50 },
          ]}
          isLoading={false}
          onBarClick={onBarClick}
        />
        <TechnicalSalesLineChart
          data={[
            { date: "2026-11-01", sales: 20, revenue: 2000 },
            { date: "2026-11-02", sales: 35, revenue: 3500 },
          ]}
          isLoading={false}
          showComparison={true}
          onPointClick={onPointClick}
        />
      </LanguageProvider>,
    );
    expect(screen.getByRole("heading", { name: "DISTRIBUCIÓN POR DISPOSITIVO" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "EMBUDO DE CONVERSIÓN" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ANÁLISIS DE TENDENCIA DE VENTAS" })).toBeInTheDocument();
    expect(screen.getByText("70.0%", { exact: false })).toBeInTheDocument();
    expect(document.querySelectorAll(".animate-pulse.h-80")).toHaveLength(0);
    fireEvent.click(screen.getByTestId("technical-pie"));
    fireEvent.click(screen.getByTestId("technical-bar-chart"));
    fireEvent.click(screen.getByTestId("technical-area-chart"));
    expect(onSliceClick).toHaveBeenCalledWith("Desktop", 60);
    expect(onBarClick).toHaveBeenCalledWith("Signup", 700);
    expect(onPointClick).toHaveBeenCalledWith("2026-11-01", 100);
  });
});

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    BarChart: ({ onClick, children }: { onClick?: (event: unknown) => void; children: React.ReactNode }) => (
      <div data-testid="technical-bar-chart" onClick={() => onClick?.({ activeLabel: "Signup", activePayload: [{ value: 700 }] })}>{children}</div>
    ),
    AreaChart: ({ onClick, children }: { onClick?: (event: unknown) => void; children: React.ReactNode }) => (
      <div data-testid="technical-area-chart" onClick={() => onClick?.({ activeLabel: "2026-11-01", activePayload: [{ value: 100 }] })}>{children}</div>
    ),
    Pie: ({ data, onClick, children }: { data: Array<{ device: string; value: number }>; onClick?: (entry: unknown) => void; children?: React.ReactNode }) => (
      <div data-testid="technical-pie" onClick={() => onClick?.({ name: data[0]?.device, value: data[0]?.value })}>{children}</div>
    ),
    Bar: ({ dataKey, onClick }: { dataKey?: string; onClick?: (entry: unknown) => void }) => (
      <span data-testid={`technical-bar-${dataKey}`} onClick={() => onClick?.({ payload: { name: "Signup", [dataKey ?? "value"]: 700, count: 700 } })} />
    ),
    Area: ({ dataKey, onClick }: { dataKey?: string; onClick?: (entry: unknown) => void }) => (
      <span data-testid={`technical-area-${dataKey}`} onClick={() => onClick?.({ payload: { date: "2026-11-01", sales: 100, revenue: 1000 } })} />
    ),
  };
});
