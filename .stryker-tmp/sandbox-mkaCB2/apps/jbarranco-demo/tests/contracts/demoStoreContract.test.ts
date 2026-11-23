// @ts-nocheck
import { describe, expect, it } from "vitest";
import {
  collection,
  db,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  addDoc,
} from "../../src/demo/demoStore";

describe("Level 5 — Contracts: demoStore Firestore API compatibility", () => {
  it("exports all required Firestore-compatible functions and sentinels", () => {
    expect(typeof collection).toBe("function");
    expect(typeof doc).toBe("function");
    expect(typeof getDocs).toBe("function");
    expect(typeof getDoc).toBe("function");
    expect(typeof addDoc).toBe("function");
    expect(typeof setDoc).toBe("function");
    expect(typeof updateDoc).toBe("function");
    expect(typeof deleteDoc).toBe("function");
    expect(typeof getCountFromServer).toBe("function");
    expect(typeof runTransaction).toBe("function");
    expect(typeof writeBatch).toBe("function");
    expect(typeof onSnapshot).toBe("function");
    expect(typeof serverTimestamp).toBe("function");
    expect(typeof increment).toBe("function");
    expect(Timestamp).toBeDefined();
    expect(db).toEqual({ kind: "demo-firestore" });
  });
});
