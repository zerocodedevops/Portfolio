// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DemoHeaderToolbar from "../../src/components/common/DemoHeaderToolbar";
import Login from "../../src/components/auth/Login";
import { AuthProvider } from "../../src/context/AuthContext";

describe("Prioridad 3 — Interactive Component Coverage: Login & DemoHeaderToolbar", () => {
  it("handles mouseMove and mouseLeave 3D tilt and 1-click role login on Login", () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </AuthProvider>,
    );

    const logo = screen.getByAltText("J.Barranco Logo");
    const stage = logo.closest("div[style]")?.parentElement;
    expect(stage).toBeTruthy();
    if (stage) {
      fireEvent.mouseMove(stage, { clientX: 100, clientY: 100 });
      fireEvent.mouseLeave(stage);
    }

    fireEvent.click(screen.getByTestId("quick-login-admin"));
  });

  it("handles role switching and reset clicks in DemoHeaderToolbar", () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <DemoHeaderToolbar />
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByTestId("demo-switch-cliente"));
    fireEvent.click(screen.getByTestId("demo-switch-empleado"));
    fireEvent.click(screen.getByTestId("demo-switch-admin"));
    fireEvent.click(screen.getByTestId("demo-reset-button"));
  });
});
