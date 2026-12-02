import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Toast from "../Toast";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    motion: {
      div: React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
        ({ children, ...props }, ref) => <div ref={ref} {...props}>{children}</div>,
      ),
    },
  };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Toast", () => {
  it.each([
    ["success", "bg-green-50", "text-green-500"],
    ["error", "bg-red-50", "text-red-500"],
    ["info", "bg-blue-50", "text-blue-500"],
  ] as const)("renders the %s variant and closes on request", (type, background, iconColor) => {
    const onClose = vi.fn();
    const { container } = render(
      <Toast message="Aviso de prueba" type={type} isVisible onClose={onClose} duration={0} />,
    );

    expect(screen.getByText("Aviso de prueba")).toBeVisible();
    expect(container.firstElementChild).toHaveClass(background);
    expect(container.querySelector(`svg.${iconColor}`)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not render when hidden or schedule a timeout", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(<Toast message="Oculto" isVisible={false} onClose={onClose} />);

    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText("Oculto")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes after its duration and cancels the timeout when unmounted", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { unmount } = render(
      <Toast message="Temporal" isVisible onClose={onClose} duration={1200} />,
    );

    act(() => vi.advanceTimersByTime(1199));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledOnce();

    onClose.mockClear();
    unmount();
    act(() => vi.advanceTimersByTime(2000));
    expect(onClose).not.toHaveBeenCalled();
  });
});
