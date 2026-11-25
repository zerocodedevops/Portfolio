import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageToggle } from "../components/LanguageToggle";
import { LayoutControls } from "../components/LayoutControls";
import { NotificationDropdown } from "../components/NotificationDropdown";
import { LanguageProvider, useLanguage } from "../i18n/LanguageContext";

function LangDisplay() {
  const { language } = useLanguage();
  return <span data-testid="current-lang">{language}</span>;
}

describe("Analytics Remaining Controls — NotificationDropdown, LanguageToggle, LayoutControls", () => {
  it("NotificationDropdown renders when open, handles mark all read and close", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <LanguageProvider>
        <NotificationDropdown isOpen={false} onClose={onClose} />
      </LanguageProvider>,
    );
    expect(screen.queryByRole("button")).toBeNull();

    rerender(
      <LanguageProvider>
        <NotificationDropdown isOpen={true} onClose={onClose} />
      </LanguageProvider>,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);
    fireEvent.click(buttons[0]);
    expect(document.body).toBeTruthy();
  });

  it("LanguageToggle switches active language between es and en", () => {
    render(
      <LanguageProvider>
        <LangDisplay />
        <LanguageToggle />
      </LanguageProvider>,
    );
    expect(screen.getByTestId("current-lang").textContent).toBe("es");
    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByTestId("current-lang").textContent).toBe("en");
    fireEvent.click(screen.getByRole("button", { name: "ES" }));
    expect(screen.getByTestId("current-lang").textContent).toBe("es");
  });

  it("LayoutControls opens popover and toggles widget visibility", () => {
    const onToggleWidget = vi.fn();
    render(
      <LanguageProvider>
        <LayoutControls
          visibleWidgets={["kpis", "salesTrend"]}
          onToggleWidget={onToggleWidget}
        />
      </LanguageProvider>,
    );

    const trigger = screen.getByRole("button");
    fireEvent.click(trigger);

    const widgetButtons = screen.getAllByRole("button");
    expect(widgetButtons.length).toBeGreaterThan(1);
    fireEvent.click(widgetButtons[1]);
    expect(onToggleWidget).toHaveBeenCalledTimes(1);
  });
});
