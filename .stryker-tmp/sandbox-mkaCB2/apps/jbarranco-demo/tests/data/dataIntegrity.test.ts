// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import {
  addDoc,
  collection,
  db,
  doc,
  getCountFromServer,
  onSnapshot,
  resetDemoEnvironment,
  runTransaction,
  serverTimestamp,
  Timestamp,
  writeBatch,
  increment,
} from "../../src/demo/demoStore";

describe("Level 17 — Data Integrity & DemoStore Primitives", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("supports Date and DemoTimestamp conversions", () => {
    const now = new Date("2026-11-22T12:00:00Z");
    const ts = Timestamp.fromDate(now);
    expect(ts.toDate().toISOString()).toBe(now.toISOString());
    expect(typeof ts.seconds).toBe("number");
  });

  it("generates automatic IDs when calling doc(collectionRef)", () => {
    const colRef = collection(db, "transactions");
    const autoDoc1 = doc(colRef);
    const autoDoc2 = doc(colRef);
    expect(autoDoc1.id).toBeTruthy();
    expect(autoDoc2.id).toBeTruthy();
    expect(autoDoc1.id).not.toBe(autoDoc2.id);
  });

  it("supports getCountFromServer, transactions, batches, sentinels, and snapshots", async () => {
    const colRef = collection(db, "transactions");
    const initialCount = (await getCountFromServer(colRef)).data().count;
    expect(initialCount).toBeGreaterThan(0);

    let snapshotCount = 0;
    const unsub = onSnapshot(colRef, (snap) => {
      snapshotCount = snap.docs.length;
    });
    expect(snapshotCount).toBe(initialCount);

    const batch = writeBatch(db);
    const newRef = doc(colRef);
    batch.set(newRef, {
      concepto: "Batch Item",
      importe: 50,
      tipo: "ingreso",
      createdAt: serverTimestamp(),
      clicks: increment(1),
    });
    await batch.commit();
    expect(snapshotCount).toBe(initialCount + 1);

    await runTransaction(db, async (tx) => {
      const snap = await tx.get(newRef);
      expect(snap.exists()).toBe(true);
      tx.update(newRef, { importe: 75 });
    });

    unsub();
  });
});
