import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const testDir = path.dirname(fileURLToPath(import.meta.url));

describe("Level 18 — Deployment & Configuration", () => {
  it("configures vite base path as /proyectos/jbarranco/", () => {
    const viteConfig = fs.readFileSync(
      path.resolve(testDir, "../../vite.config.ts"),
      "utf8",
    );
    expect(viteConfig).toContain('base: "/proyectos/jbarranco/"');
  });

  it("uses unified Tailwind v4 source('..') in admin.css", () => {
    const adminCss = fs.readFileSync(
      path.resolve(testDir, "../../src/styles/admin.css"),
      "utf8",
    );
    expect(adminCss).toContain('@import "tailwindcss" source("..");');
  });
});
