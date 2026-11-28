// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useTracking } from "../../src/hooks/useTracking";

afterEach(() => {
  cleanup();
  delete window.gtag;
  vi.restoreAllMocks();
});

describe("useTracking", () => {
  it("logs local analytics when no global gtag is configured", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const { result } = renderHook(() => useTracking());

    result.current.trackEvent("open_dialog", "Engagement", "Estimate");

    expect(log).toHaveBeenCalledWith("[Track] Action: open_dialog, Category: Engagement, Label: Estimate");
  });

  it("sends generic, CTA and WhatsApp events to gtag with their expected categories", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    vi.spyOn(console, "log").mockImplementation(() => {});
    const { result } = renderHook(() => useTracking());

    result.current.trackEvent("custom", "Category", "Label");
    result.current.trackCTAClick("Solicitar presupuesto");
    result.current.trackWhatsAppClick();

    expect(gtag).toHaveBeenNthCalledWith(1, "event", "custom", {
      event_category: "Category",
      event_label: "Label",
    });
    expect(gtag).toHaveBeenNthCalledWith(2, "event", "click_cta", {
      event_category: "Engagement",
      event_label: "Solicitar presupuesto",
    });
    expect(gtag).toHaveBeenNthCalledWith(3, "event", "click_whatsapp", {
      event_category: "Conversion",
      event_label: "WhatsApp Float",
    });
  });
});
