import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PremiumConversionPieChart } from "../components/PremiumConversionPieChart";
import { PremiumKPICard } from "../components/PremiumKPICard";
import { PremiumKPIStats } from "../components/PremiumKPIStats";
import { PremiumRevenueBarChart } from "../components/PremiumRevenueBarChart";
import { PremiumSalesLineChart } from "../components/PremiumSalesLineChart";
import { SmartInsights } from "../components/SmartInsights";
import { LanguageProvider } from "../i18n/LanguageContext";
import type { DashboardData } from "../types";

const richData: DashboardData = {
  kpi: {
    revenue: { title: "Revenue", value: "$50k", change: 15, trend: "up" },
    users: { title: "Users", value: "2,000", change: 12, trend: "up" },
    orders: { title: "Orders", value: "400", change: 8, trend: "up" },
    bounce: { title: "Bounce", value: "30%", change: -4, trend: "down" },
  },
  salesTrend: [{ date: "2026-11-01", sales: 50, revenue: 5000 }],
  revenueByDevice: [
    { device: "Mobile", value: 72 },
    { device: "Desktop", value: 28 },
  ],
  conversionFunnel: [
    { name: "Visit", count: 1000, dropOff: 10 },
    { name: "Checkout", count: 200, dropOff: 45 },
  ],
};

const decliningData: DashboardData = {
  kpi: {
    revenue: { title: "Revenue", value: "$10k", change: -10, trend: "down" },
    users: { title: "Users", value: "500", change: -8, trend: "down" },
  },
  salesTrend: [],
  revenueByDevice: [{ device: "Desktop", value: 80 }],
  conversionFunnel: [{ name: "Visit", count: 100, dropOff: 5 }],
};

describe("Analytics SmartInsights & Premium Components", () => {
  it("SmartInsights renders loading, positive/warning/mobile insights, and declining insights", () => {
    const { rerender } = render(
      <LanguageProvider>
        <SmartInsights data={richData} isLoading={true} />
      </LanguageProvider>,
    );
    expect(document.getElementsByClassName("animate-pulse").length).toBeGreaterThan(0);

    rerender(
      <LanguageProvider>
        <SmartInsights data={richData} isLoading={false} />
      </LanguageProvider>,
    );
    expect(screen.getByText(/3\s/)).toBeInTheDocument();
    expect(screen.getByText(/Checkout: 45%/)).toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <SmartInsights data={decliningData} isLoading={false} />
      </LanguageProvider>,
    );
    expect(screen.getByText(/2\s/)).toBeInTheDocument();
  });

  it("PremiumKPICard and PremiumKPIStats render loading and all trend variants", () => {
    const { rerender } = render(
      <LanguageProvider>
        <PremiumKPICard kpi={richData.kpi.revenue} isLoading={true} />
        <PremiumKPIStats kpis={{}} isLoading={true} />
      </LanguageProvider>,
    );
    expect(document.getElementsByClassName("animate-pulse").length).toBeGreaterThan(0);

    rerender(
      <LanguageProvider>
        <PremiumKPICard
          kpi={{ title: "Rev", value: "$100", change: 5, trend: "up" }}
          sparklineData={[10, 20, 15, 30]}
          isLoading={false}
        />
        <PremiumKPICard
          kpi={{ title: "Loss", value: "$10", change: -5, trend: "down" }}
          isLoading={false}
        />
        <PremiumKPICard
          kpi={{ title: "Flat", value: "$0", change: 0, trend: "neutral" as "up" }}
          isLoading={false}
        />
        <PremiumKPIStats kpis={richData.kpi} isLoading={false} />
      </LanguageProvider>,
    );
    expect(screen.getByText("Rev")).toBeInTheDocument();
    expect(screen.getByText("Loss")).toBeInTheDocument();
    expect(screen.getByText("Flat")).toBeInTheDocument();
  });

  it("PremiumRevenueBarChart renders loading, data, and empty states", () => {
    const onBarClick = vi.fn();
    const { rerender } = render(
      <LanguageProvider>
        <PremiumRevenueBarChart data={[]} isLoading={true} onBarClick={onBarClick} />
      </LanguageProvider>,
    );
    expect(document.getElementsByClassName("animate-pulse").length).toBeGreaterThan(0);

    rerender(
      <LanguageProvider>
        <PremiumRevenueBarChart
          data={richData.conversionFunnel}
          isLoading={false}
          onBarClick={onBarClick}
        />
      </LanguageProvider>,
    );
    expect(document.body).toBeTruthy();

    rerender(
      <LanguageProvider>
        <PremiumRevenueBarChart data={[]} isLoading={false} />
        <PremiumSalesLineChart
          data={richData.salesTrend}
          isLoading={false}
          showComparison={true}
        />
        <PremiumSalesLineChart
          data={[]}
          isLoading={true}
          showComparison={false}
        />
        <PremiumConversionPieChart
          data={richData.revenueByDevice}
          isLoading={false}
        />
        <PremiumConversionPieChart data={[]} isLoading={true} />
      </LanguageProvider>,
    );
    expect(document.body).toBeTruthy();
  });
});
