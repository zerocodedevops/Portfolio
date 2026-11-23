// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../../src/components/auth/Login";
import { AuthProvider } from "../../src/context/AuthContext";

describe("Level 12 — Accessibility (Automated WCAG Checks)", () => {
  it("Login page has proper h1 heading, alt text, and accessible button labels", () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </AuthProvider>,
    );

    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toBeTruthy();

    const logo = screen.getByAltText("J.Barranco Logo");
    expect(logo).toBeTruthy();

    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBe(3);
    for (const btn of buttons) {
      expect(btn.textContent?.trim().length).toBeGreaterThan(0);
    }
  });
});
