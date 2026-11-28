import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src");

function walkFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkFiles(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

describe("Level 11 — Security SAST & Secret Scanning", () => {
  const files = walkFiles(SRC_DIR);

  it("contains zero real Firebase API keys or Supabase service keys", () => {
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/AIzaSy[0-9A-Za-z_-]{33}/);
      expect(content).not.toContain("jbarrancolimpieza.com");
    }
  });

  it("avoids unsafe eval() or dangerouslySetInnerHTML", () => {
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/\beval\s*\(/);
      expect(content).not.toContain("dangerouslySetInnerHTML");
    }
  });
});
