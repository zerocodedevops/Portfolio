import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    mockAddDoc,
    mockCollection,
    mockDoc,
    mockGetDocs,
    mockOnSnapshot,
    mockOrderBy,
    mockQuery,
    mockRunTransaction,
    mockUpdateDoc,
    mockWhere,
    mockTimestampNow,
} = vi.hoisted(() => ({
    mockAddDoc: vi.fn(),
    mockCollection: vi.fn((_db, name) => ({ _collection: name })),
    mockDoc: vi.fn((_dbOrCol, ...parts) => ({ _doc: parts.join("/") })),
    mockGetDocs: vi.fn(),
    mockOnSnapshot: vi.fn(),
    mockOrderBy: vi.fn((field, dir) => ({ _orderBy: `${field}:${dir}` })),
    mockQuery: vi.fn((...args) => ({ _query: args })),
    mockRunTransaction: vi.fn(),
    mockUpdateDoc: vi.fn(),
    mockWhere: vi.fn((f, op, v) => ({ _where: `${f}${op}${v}` })),
    mockTimestampNow: vi.fn(() => ({ seconds: 1700000000, nanoseconds: 0 })),
}));

vi.mock("firebase/firestore", () => ({
    addDoc: mockAddDoc,
    collection: mockCollection,
    doc: mockDoc,
    getDocs: mockGetDocs,
    onSnapshot: mockOnSnapshot,
    orderBy: mockOrderBy,
    query: mockQuery,
    runTransaction: mockRunTransaction,
    Timestamp: { now: mockTimestampNow },
    updateDoc: mockUpdateDoc,
    where: mockWhere,
}));

vi.mock("../../src/firebase/config", () => ({
    db: { _mockDb: true },
}));

import {
    approveRequest,
    createRequest,
    getPendingRequests,
    getRequestsHistory,
    rejectRequest,
    subscribeToEmployeeRequests,
    subscribeToPendingRequests,
    subscribeToRequestsHistory,
} from "../../src/services/requestsService";

describe("requestsService — exhaustive branch coverage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    it("getPendingRequests returns mapped docs and rethrows on error", async () => {
        mockGetDocs.mockResolvedValueOnce({
            docs: [{ id: "req-1", data: () => ({ producto: "Lejía", estado: "pendiente" }) }],
        });

        const res = await getPendingRequests();
        expect(res).toEqual([{ id: "req-1", producto: "Lejía", estado: "pendiente" }]);

        mockGetDocs.mockRejectedValueOnce(new Error("firestore down"));
        await expect(getPendingRequests()).rejects.toThrow("firestore down");
    });

    it("subscribeToPendingRequests invokes callback on snapshot and handles error", () => {
        const unsub = vi.fn();
        mockOnSnapshot.mockImplementationOnce((_q, onNext, onErr) => {
            onNext({ docs: [{ id: "req-2", data: () => ({ producto: "Fregasuelos" }) }] });
            onErr(new Error("sub error"));
            return unsub;
        });

        const cb = vi.fn();
        const result = subscribeToPendingRequests(cb);
        expect(result).toBe(unsub);
        expect(cb).toHaveBeenCalledWith([{ id: "req-2", producto: "Fregasuelos" }]);
        expect(console.error).toHaveBeenCalled();
    });

    it("getRequestsHistory returns mapped docs and rethrows on error", async () => {
        mockGetDocs.mockResolvedValueOnce({
            docs: [{ id: "req-3", data: () => ({ producto: "Guantes" }) }],
        });

        const res = await getRequestsHistory();
        expect(res).toEqual([{ id: "req-3", producto: "Guantes" }]);

        mockGetDocs.mockRejectedValueOnce(new Error("history error"));
        await expect(getRequestsHistory()).rejects.toThrow("history error");
    });

    it("subscribeToRequestsHistory invokes callback on snapshot and handles error", () => {
        const unsub = vi.fn();
        mockOnSnapshot.mockImplementationOnce((_q, onNext, onErr) => {
            onNext({ docs: [{ id: "req-4", data: () => ({ producto: "Bolsas" }) }] });
            onErr(new Error("hist sub error"));
            return unsub;
        });

        const cb = vi.fn();
        const result = subscribeToRequestsHistory(cb);
        expect(result).toBe(unsub);
        expect(cb).toHaveBeenCalledWith([{ id: "req-4", producto: "Bolsas" }]);
        expect(console.error).toHaveBeenCalled();
    });

    it("createRequest creates document and rethrows on error", async () => {
        mockAddDoc.mockResolvedValueOnce({ id: "new-req-id" });

        const id = await createRequest({
            empleadoId: "emp-1",
            empleadoNombre: "Carlos",
            producto: "Lejía",
            cantidad: 3,
        } as any);
        expect(id).toBe("new-req-id");
        expect(mockAddDoc).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                empleadoId: "emp-1",
                estado: "pendiente",
            }),
        );

        mockAddDoc.mockRejectedValueOnce(new Error("create fail"));
        await expect(
            createRequest({ empleadoId: "emp-1", producto: "Lejía", cantidad: 1 } as any),
        ).rejects.toThrow("create fail");
    });

    it("subscribeToEmployeeRequests invokes callback and warns on error", () => {
        const unsub = vi.fn();
        mockOnSnapshot.mockImplementationOnce((_q, onNext, onErr) => {
            onNext({ docs: [{ id: "req-5", data: () => ({ empleadoId: "emp-1" }) }] });
            onErr(new Error("index missing"));
            return unsub;
        });

        const cb = vi.fn();
        const result = subscribeToEmployeeRequests("emp-1", cb);
        expect(result).toBe(unsub);
        expect(cb).toHaveBeenCalledWith([{ id: "req-5", empleadoId: "emp-1" }]);
        expect(console.warn).toHaveBeenCalled();
    });

    it("approveRequest throws when request does not exist or is not pending", async () => {
        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({ exists: () => false }),
            });
        });
        await expect(approveRequest("missing")).rejects.toThrow("Request not found");

        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({ estado: "aprobada" }),
                }),
            });
        });
        await expect(approveRequest("already-approved")).rejects.toThrow("Request is not pending");
    });

    it("approveRequest throws when warehouse product is missing or stock is insufficient", async () => {
        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({ estado: "pendiente", producto: "Lejía", cantidad: 5 }),
                }),
            });
        });
        mockGetDocs.mockResolvedValueOnce({ empty: true, docs: [] });
        await expect(approveRequest("no-stock")).rejects.toThrow(
            'Product "Lejía" not found in warehouse',
        );

        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({ estado: "pendiente", producto: "Lejía", cantidad: 10 }),
                }),
            });
        });
        mockGetDocs.mockResolvedValueOnce({
            empty: false,
            docs: [undefined],
        });
        await expect(approveRequest("invalid-wh-doc")).rejects.toThrow(
            "Warehouse item document reference is invalid",
        );

        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({ estado: "pendiente", producto: "Lejía", cantidad: 10 }),
                }),
            });
        });
        mockGetDocs.mockResolvedValueOnce({
            empty: false,
            docs: [{ ref: "wh-ref", data: () => ({ cantidad: 4, categoria: "Químicos" }) }],
        });
        await expect(approveRequest("low-stock")).rejects.toThrow("Insufficient stock in warehouse");
    });

    it("approveRequest succeeds without clienteId", async () => {
        const txUpdate = vi.fn();
        const txSet = vi.fn();
        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({ estado: "pendiente", producto: "Lejía", cantidad: 2 }),
                }),
                update: txUpdate,
                set: txSet,
            });
        });
        mockGetDocs.mockResolvedValueOnce({
            empty: false,
            docs: [{ ref: "wh-ref", data: () => ({ cantidad: 10, categoria: "Químicos" }) }],
        });

        await approveRequest("req-ok-no-client");
        expect(txUpdate).toHaveBeenCalledTimes(2);
        expect(txSet).not.toHaveBeenCalled();
    });

    it("approveRequest creates new client stock when clienteId has no existing stock", async () => {
        const txUpdate = vi.fn();
        const txSet = vi.fn();
        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({
                        estado: "pendiente",
                        producto: "Lejía",
                        cantidad: 3,
                        clienteId: "cli-1",
                    }),
                }),
                update: txUpdate,
                set: txSet,
            });
        });
        mockGetDocs
            .mockResolvedValueOnce({
                empty: false,
                docs: [{ ref: "wh-ref", data: () => ({ cantidad: 10, categoria: "Químicos" }) }],
            })
            .mockResolvedValueOnce({ empty: true, docs: [] });

        await approveRequest("req-new-client-stock");
        expect(txSet).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                clienteId: "cli-1",
                clienteNombre: "Unknown",
                cantidad: 3,
            }),
        );
        expect(txUpdate).toHaveBeenCalledTimes(2);
    });

    it("approveRequest increments existing client stock when clienteId already has stock", async () => {
        const txUpdate = vi.fn();
        mockRunTransaction.mockImplementationOnce(async (_db, fn) => {
            await fn({
                get: vi.fn().mockResolvedValue({
                    exists: () => true,
                    data: () => ({
                        estado: "pendiente",
                        producto: "Lejía",
                        cantidad: 3,
                        clienteId: "cli-1",
                        clienteNombre: "Comunidad Sol",
                    }),
                }),
                update: txUpdate,
                set: vi.fn(),
            });
        });
        mockGetDocs
            .mockResolvedValueOnce({
                empty: false,
                docs: [{ ref: "wh-ref", data: () => ({ cantidad: 10, categoria: "Químicos" }) }],
            })
            .mockResolvedValueOnce({
                empty: false,
                docs: [{ ref: "cs-ref", data: () => ({ cantidad: 7 }) }],
            });

        await approveRequest("req-existing-client-stock");
        expect(txUpdate).toHaveBeenCalledWith(
            "cs-ref",
            expect.objectContaining({ cantidad: 10 }),
        );
    });

    it("rejectRequest updates status and rethrows on error", async () => {
        mockUpdateDoc.mockResolvedValueOnce(undefined);
        await rejectRequest("req-rej", "Sin presupuesto");
        expect(mockUpdateDoc).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                estado: "rechazada",
                motivoRechazo: "Sin presupuesto",
            }),
        );

        mockUpdateDoc.mockRejectedValueOnce(new Error("reject fail"));
        await expect(rejectRequest("req-rej", "Motivo")).rejects.toThrow("reject fail");
    });
});
