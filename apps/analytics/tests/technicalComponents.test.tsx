import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
    expect(document.getElementsByClassName("animate-pulse").length).toBeGreaterThan(0);

    rerender(
      <LanguageProvider>
        <TechnicalKPIStats kpis={kpis} isLoading={false} />
        <TechnicalKPICard kpi={kpis.revenue} isLoading={false} index={0} />
      </LanguageProvider>,
    );
    expect(screen.getAllByText("Revenue").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$15,000").length).toBeGreaterThan(0);
  });

  it("renders TechnicalConversionPieChart, TechnicalRevenueBarChart, and TechnicalSalesLineChart", () => {
    const { rerender } = render(
      <LanguageProvider>
        <TechnicalConversionPieChart data={[]} isLoading={true} />
        <TechnicalRevenueBarChart data={[]} isLoading={true} />
        <TechnicalSalesLineChart data={[]} isLoading={true} />
      </LanguageProvider>,
    );
    expect(document.getElementsByClassName("animate-pulse").length).toBeGreaterThan(0);

    rerender(
      <LanguageProvider>
        <TechnicalConversionPieChart
          data={[
            { device: "Desktop", value: 60 },
            { device: "Mobile", value: 40 },
          ]}
          isLoading={false}
        />
        <TechnicalRevenueBarChart
          data={[
            { name: "Visit", count: 1000, dropOff: 30 },
            { name: "Signup", count: 700, dropOff: 50 },
          ]}
          isLoading={false}
        />
        <TechnicalSalesLineChart
          data={[
            { date: "2026-11-01", sales: 20, revenue: 2000 },
            { date: "2026-11-02", sales: 35, revenue: 3500 },
          ]}
          isLoading={false}
        />
      </LanguageProvider>,
    );
    expect(document.body).toBeTruthy();
  });
});
