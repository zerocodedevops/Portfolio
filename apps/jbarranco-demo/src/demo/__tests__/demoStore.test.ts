import { beforeEach, describe, expect, it } from "vitest";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  db,
  deleteField,
  deleteDoc,
  doc,
  getActiveListenersCount,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "../demoStore";
import { resetDemoEnvironment } from "../demoStore";

describe("demoStore — Forensic CRUD & Persistence", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("reads seeded collections (clientes, empleados, trabajos, transactions)", async () => {
    const clientsSnap = await getDocs(collection(db, "clientes"));
    expect(clientsSnap.docs.length).toBeGreaterThan(0);

    const employeesSnap = await getDocs(collection(db, "empleados"));
    expect(employeesSnap.docs.length).toBeGreaterThan(0);

    const jobsSnap = await getDocs(collection(db, "trabajos"));
    expect(jobsSnap.docs.length).toBeGreaterThan(0);
  });

  it("creates, updates, and deletes a document in transactions", async () => {
    const colRef = collection(db, "transactions");
    const before = await getDocs(colRef);

    const createdRef = await addDoc(colRef, {
      concepto: "Test Forense",
      importe: 123.45,
      tipo: "ingreso",
    });
    expect(createdRef.id).toBeTruthy();

    const afterAdd = await getDocs(colRef);
    expect(afterAdd.docs.length).toBe(before.docs.length + 1);

    await updateDoc(doc(db, "transactions", createdRef.id), {
      concepto: "Test Forense Actualizado",
    });

    const afterUpdate = await getDocs(colRef);
    const updatedDoc = afterUpdate.docs.find((d) => d.id === createdRef.id);
    expect(updatedDoc?.data().concepto).toBe("Test Forense Actualizado");

    await deleteDoc(doc(db, "transactions", createdRef.id));
    const afterDelete = await getDocs(colRef);
    expect(afterDelete.docs.length).toBe(before.docs.length);
  });

  it("applies nested field sentinels and converts dates to demo timestamps", async () => {
    const ref = doc(collection(db, "qa-store"), "nested-1");
    await setDoc(ref, {
      profile: { name: "Ada", score: 2 },
      tags: ["initial", "shared"],
      removable: ["remove", "keep"],
      removeMe: true,
      createdAt: new Date("2026-01-02T03:04:05.000Z"),
    });

    await updateDoc(ref, {
      "profile.score": increment(3),
      tags: arrayUnion("shared", "new"),
      removable: arrayRemove("remove"),
      removeMe: deleteField(),
      updatedAt: serverTimestamp(),
    });
    const snapshot = await getDoc(ref);

    expect(snapshot.get("profile.score")).toBe(5);
    expect(snapshot.get("tags")).toEqual(["initial", "shared", "new"]);
    expect(snapshot.get("removable")).toEqual(["keep"]);
    expect(snapshot.get("removeMe")).toBeUndefined();
    expect(snapshot.get("createdAt").toDate()).toEqual(new Date("2026-01-02T03:04:05.000Z"));
    expect(snapshot.get("updatedAt").toDate()).toBeInstanceOf(Date);
  });

  it("filters nested values, orders and limits query results, and counts matching docs", async () => {
    const col = collection(db, "qa-store-query");
    await setDoc(doc(col, "one"), { profile: { score: 4 }, active: true });
    await setDoc(doc(col, "two"), { profile: { score: 8 }, active: true });
    await setDoc(doc(col, "three"), { profile: { score: 6 }, active: false });

    const matching = query(col, where("active", "==", true), where("profile.score", ">=", 4), orderBy("profile.score", "desc"), limit(1));
    const snapshot = await getDocs(matching);
    const count = await getCountFromServer(query(col, where("active", "==", true)));

    expect(snapshot.docs.map((entry) => entry.id)).toEqual(["two"]);
    expect(snapshot.size).toBe(1);
    expect(snapshot.empty).toBe(false);
    expect(count.data().count).toBe(2);
  });

  it("implements scalar, set, array and document-ID query operators", async () => {
    const col = collection(db, "qa-store-operators");
    await setDoc(doc(col, "alpha"), { score: 1, tags: ["A"] });
    await setDoc(doc(col, "beta"), { score: 2, tags: ["A", "B"] });
    await setDoc(doc(col, "gamma"), { score: 3, tags: ["C"] });
    await setDoc(doc(col, "null-value"), { score: 0, nullable: null });
    const idsFor = async (constraint: ReturnType<typeof where>) =>
      (await getDocs(query(col, constraint))).docs.map((entry) => entry.id);

    expect(await idsFor(where("score", "!=", 1))).toEqual(["beta", "gamma", "null-value"]);
    expect(await idsFor(where("score", "<", 3))).toEqual(["alpha", "beta", "null-value"]);
    expect(await idsFor(where("score", "<=", 2))).toEqual(["alpha", "beta", "null-value"]);
    expect(await idsFor(where("score", ">", 1))).toEqual(["beta", "gamma"]);
    expect(await idsFor(where("score", ">=", 2))).toEqual(["beta", "gamma"]);
    expect(await idsFor(where("score", "in", [1, 3]))).toEqual(["alpha", "gamma"]);
    expect(await idsFor(where("score", "not-in", [1, 2]))).toEqual(["gamma", "null-value"]);
    expect(await idsFor(where("tags", "array-contains", "B"))).toEqual(["beta"]);
    expect(await idsFor(where("tags", "array-contains-any", ["B", "C"]))).toEqual(["beta", "gamma"]);
    expect(await idsFor(where("__name__", "==", "alpha"))).toEqual(["alpha"]);
    expect(await idsFor(where("nullable", "==", null))).toEqual(["null-value"]);
    expect(await idsFor(where("nullable", "==", undefined))).toEqual(["alpha", "beta", "gamma"]);
    expect(await idsFor(where("nullable", "!=", null))).toEqual([]);
  });

  it("notifies document subscribers only for matching collection writes and unsubscribes idempotently", async () => {
    const col = collection(db, "qa-store-listeners");
    const ref = doc(col, "watched");
    const seen: Array<number | undefined> = [];
    const unsubscribe = onSnapshot(ref, (snapshot) => seen.push(snapshot.get("value") as number | undefined));
    expect(getActiveListenersCount()).toBe(1);

    await setDoc(doc(collection(db, "qa-store-other"), "ignored"), { value: 99 });
    await setDoc(ref, { value: 1 });
    expect(seen).toEqual([undefined, 1]);

    unsubscribe();
    unsubscribe();
    expect(getActiveListenersCount()).toBe(0);
    await setDoc(ref, { value: 2 });
    expect(seen).toEqual([undefined, 1]);
  });
});
