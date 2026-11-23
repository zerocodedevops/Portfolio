// @ts-nocheck
import { describe, expect, it } from "vitest";
import {
  addDoc,
  collection,
  db,
  getDocs,
  resetDemoEnvironment,
} from "../../src/demo/demoStore";

describe("Level 10 — Performance & Volume Testing", () => {
  it("resets and seeds 19 collections within 250ms", () => {
    const start = performance.now();
    resetDemoEnvironment();
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(250);
  });

  it("handles 200 sequential inserts and full collection scan under 500ms", async () => {
    resetDemoEnvironment();
    const colRef = collection(db, "transactions");
    const start = performance.now();
    for (let i = 0; i < 200; i++) {
      await addDoc(colRef, { concepto: `Perf ${i}`, importe: i, tipo: "gasto" });
    }
    const snap = await getDocs(colRef);
    const duration = performance.now() - start;
    expect(snap.docs.length).toBeGreaterThanOrEqual(200);
    expect(duration).toBeLessThan(500);
  });
});
