// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import {
  addDoc,
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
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
});
