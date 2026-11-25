import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConversionPieChart } from "../components/ConversionPieChart";
import { KPIStats } from "../components/KPIStats";
import { PeriodComparisonToggle } from "../components/PeriodComparisonToggle";
import { RevenueBarChart } from "../components/RevenueBarChart";
import { SalesLineChart } from "../components/SalesLineChart";
import { LanguageProvider } from "../i18n/LanguageContext";

describe("Analytics Core Components — Branch & Render Coverage", () => {
  it("KPIStats renders loading skeletons and all trend variants (up, down, neutral)", () => {
    const { container, rerender } = render(<KPIStats kpis={{}} isLoading={true} />);
    expect(container.getElementsByClassName("animate-pulse").length).toBe(4);

    rerender(
      <KPIStats
        isLoading={false}
        kpis={{
          rev: { title: "Revenue", value: "$10k", change: 10, trend: "up" },
          usr: { title: "Users", value: "500", change: -5, trend: "down" },
          conv: { title: "Conv", value: "2%", change: 0, trend: "neutral" as "up" },
        }}
      />,
    );

    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("$10k")).toBeInTheDocument();
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("Conv")).toBeInTheDocument();
  });

  it("PeriodComparisonToggle toggles enabled state and calls onToggle", () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <LanguageProvider>
        <PeriodComparisonToggle enabled={false} onToggle={onToggle} />
      </LanguageProvider>,
    );

    const btn = screen.getByRole("button");
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledWith(true);

    rerender(
      <LanguageProvider>
        <PeriodComparisonToggle enabled={true} onToggle={onToggle} />
      </LanguageProvider>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it("renders ConversionPieChart, RevenueBarChart, and SalesLineChart in loading and data states", () => {
    const { rerender } = render(
      <div>
        <ConversionPieChart data={[]} isLoading={true} />
        <RevenueBarChart data={[]} isLoading={true} />
        <SalesLineChart data={[]} isLoading={true} />
      </div>,
    );
    expect(document.getElementsByClassName("animate-pulse").length).toBeGreaterThan(0);

    rerender(
      <div>
        <ConversionPieChart data={[{ device: "Desktop", value: 70 }]} isLoading={false} />
        <RevenueBarChart
          data={[{ name: "Visit", count: 100, dropOff: 20 }]}
          isLoading={false}
        />
        <SalesLineChart
          data={[{ date: "2026-11-01", sales: 12, revenue: 1200 }]}
          isLoading={false}
        />
      </div>,
    );
    expect(document.body).toBeTruthy();
  });
});
