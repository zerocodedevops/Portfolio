// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_PRIMARY_CREDENTIALS, loginAsDemoRole } from "../../src/demo/demoAuth";
import { DEMO_PDF_DISABLED_MESSAGE } from "../../src/demo/demoConstants";
import { resetDemoEnvironment } from "../../src/demo/demoStore";

describe("Level 9 — Acceptance Criteria (Given / When / Then)", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("GIVEN an admin user WHEN logging in THEN displayName is Administrador Empresa", () => {
    const account = loginAsDemoRole("admin");
    expect(account.displayName).toBe("Administrador Empresa");
    expect(DEMO_PRIMARY_CREDENTIALS.admin.label).toBe("Administrador Empresa");
  });

  it("GIVEN demo environment WHEN checking PDF restriction message THEN it clearly states demo mode", () => {
    expect(DEMO_PDF_DISABLED_MESSAGE.toLowerCase()).toContain("demo");
  });
});
