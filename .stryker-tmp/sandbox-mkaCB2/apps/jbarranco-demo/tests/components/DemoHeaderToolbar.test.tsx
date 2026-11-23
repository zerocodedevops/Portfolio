// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DemoHeaderToolbar from "../../src/components/common/DemoHeaderToolbar";
import { AuthProvider } from "../../src/context/AuthContext";

describe("Level 3 — Component Testing: DemoHeaderToolbar", () => {
  it("renders discreet white pill with Portfolio link, 3 role buttons, and Reset button", () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <DemoHeaderToolbar />
        </MemoryRouter>
      </AuthProvider>,
    );

    const toolbar = screen.getByTestId("demo-floating-toolbar");
    expect(toolbar.className).toContain("bg-white");
    expect(screen.getByTestId("demo-switch-admin")).toBeTruthy();
    expect(screen.getByTestId("demo-switch-cliente")).toBeTruthy();
    expect(screen.getByTestId("demo-switch-empleado")).toBeTruthy();
    expect(screen.getByTestId("demo-reset-button")).toBeTruthy();
    expect(screen.getByText("← Portfolio")).toBeTruthy();
  });
});
