// @ts-nocheck
import { describe, expect, it } from "vitest";
import {
  collection,
  db,
  doc,
  getDocs,
  resetDemoEnvironment,
  runTransaction,
} from "../../src/demo/demoStore";

describe("Level 16 — Reliability & Resilience", () => {
  it("rolls back or preserves state when a transaction throws mid-flight", async () => {
    resetDemoEnvironment();
    const colRef = collection(db, "transactions");
    const before = (await getDocs(colRef)).docs.length;

    await expect(
      runTransaction(db, async (tx) => {
        const newRef = doc(colRef);
        tx.set(newRef, { concepto: "Should Rollback", importe: 999 });
        throw new Error("Simulated network/power failure");
      }),
    ).rejects.toThrow("Simulated network/power failure");

    const after = (await getDocs(colRef)).docs.length;
    expect(after).toBe(before);
  });
});
