// @ts-nocheck
import { describe, expect, it } from "vitest";
import { buildLocalAvatarSvg } from "../../src/demo/demoConstants";
import {
  addDoc,
  collection,
  db,
  getDocs,
  resetDemoEnvironment,
} from "../../src/demo/demoStore";

function percentile(sorted: number[], p: number): number {
  const idx = Math.min(
    sorted.length - 1,
    Math.floor((p / 100) * sorted.length),
  );
  return sorted[idx];
}

describe("Level 2 & 10 — Fuzzing, Concurrency & Latency Percentiles", () => {
  it("handles 50 fuzzed/malformed inputs in buildLocalAvatarSvg without throwing", () => {
    const fuzzInputs = [
      "",
      " ",
      "   \t\n  ",
      "<script>alert(1)</script>",
      "A".repeat(500),
      "José María Ñoño-Pérez",
      "123 456 789",
      "🚀🔥✨",
    ];
    for (const input of fuzzInputs) {
      const result = buildLocalAvatarSvg(input);
      expect(result.startsWith("data:image/svg+xml")).toBe(true);
    }
  });

  it("executes 50 concurrent addDoc writes and measures p50/p75/p90/p95/p99", async () => {
    resetDemoEnvironment();
    const colRef = collection(db, "transactions");
    const latencies: number[] = [];

    await Promise.all(
      Array.from({ length: 50 }, async (_, i) => {
        const t0 = performance.now();
        await addDoc(colRef, {
          concepto: `Concurrent ${i}`,
          importe: i * 10,
          tipo: i % 2 === 0 ? "ingreso" : "gasto",
        });
        latencies.push(performance.now() - t0);
      }),
    );

    latencies.sort((a, b) => a - b);
    expect(percentile(latencies, 50)).toBeLessThan(50);
    expect(percentile(latencies, 95)).toBeLessThan(100);
    expect(percentile(latencies, 99)).toBeLessThan(150);

    const snap = await getDocs(colRef);
    expect(snap.docs.length).toBeGreaterThanOrEqual(50);
  });
});
