// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../../src/components/auth/Login";
import { AuthProvider } from "../../src/context/AuthContext";

describe("Level 3 — Component Testing: Login 3D", () => {
  it("renders 3D logo, 3 role cards, and zero email/password inputs", () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByAltText("J.Barranco Logo")).toBeTruthy();
    expect(screen.getByTestId("quick-login-admin")).toBeTruthy();
    expect(screen.getByTestId("quick-login-cliente")).toBeTruthy();
    expect(screen.getByTestId("quick-login-empleado")).toBeTruthy();
    expect(document.querySelector('input[type="email"]')).toBeNull();
    expect(document.querySelector('input[type="password"]')).toBeNull();
  });
});
