// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	db,
	doc,
	resetDemoStore,
	setDoc,
} from "../../demo/demoStore";
import type { VecinoData } from "../../types/domain";
import { useUnreadConversationCount } from "../useUnreadConversationCount";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const timestamp = (millis: number) => ({ toDate: () => new Date(millis) });
const resident: VecinoData = { uid: "resident-a", idComunidad: "community-a" };

async function seedConversation(id: string, data: Record<string, unknown>) {
	await setDoc(doc(db, "conversaciones", id), {
		participantes: ["resident-a", "resident-b"],
		idComunidad: "community-a",
		ultimoMensajeId: `message-${id}`,
		ultimoMensajePor: "resident-b",
		actualizadoEn: timestamp(500),
		...data,
	});
}

describe("useUnreadConversationCount", () => {
	beforeEach(() => resetDemoStore());
	afterEach(() => document.body.replaceChildren());

	function mount(initialResident: VecinoData | null) {
		let current = -1;
		const host = document.createElement("div");
		document.body.append(host);
		const root = createRoot(host);
		function Probe({ value }: { value: VecinoData | null }) {
			current = useUnreadConversationCount(value);
			return null;
		}
		const rerender = (value: VecinoData | null) => {
			act(() => root.render(createElement(Probe, { value })));
		};
		rerender(initialResident);
		return { get current() { return current; }, rerender, unmount: () => act(() => root.unmount()) };
	}

	it("returns zero without both resident identifiers and resets when resident data disappears", async () => {
		const hook = mount(null);
		expect(hook.current).toBe(0);
		hook.rerender({ uid: "resident-a" });
		expect(hook.current).toBe(0);

		await act(async () => {
			await seedConversation("visible", { actualizadoEn: timestamp(500), leidoEn: { "resident-a": timestamp(100) } });
		});
		hook.rerender(resident);
		expect(hook.current).toBe(1);
		hook.rerender(null);
		expect(hook.current).toBe(0);
		hook.unmount();
	});

	it("counts only incoming, visible messages newer than both read and deletion timestamps", async () => {
		await seedConversation("unread", { actualizadoEn: timestamp(500), leidoEn: { "resident-a": timestamp(200) } });
		await seedConversation("unread-without-read-marker", { actualizadoEn: timestamp(500) });
		await seedConversation("own-message", { ultimoMensajePor: "resident-a" });
		await seedConversation("hidden", { ocultadaPara: { "resident-a": true } });
		await seedConversation("already-read", { leidoEn: { "resident-a": timestamp(500) } });
		await seedConversation("deleted-before", { borradaDesde: { "resident-a": timestamp(500) } });
		await seedConversation("no-message", { ultimoMensajeId: "" });
		await seedConversation("read-after-delete", {
			actualizadoEn: timestamp(500),
			leidoEn: { "resident-a": timestamp(200) },
			borradaDesde: { "resident-a": timestamp(600) },
		});
		await seedConversation("other-community", { idComunidad: "community-b" });
		await seedConversation("invalid-date", { actualizadoEn: { toDate: () => new Date(Number.NaN) } });

		const hook = mount(resident);
		expect(hook.current).toBe(2);
		hook.unmount();
	});

	it("updates the live count when a message is read and isolates the new resident subscription", async () => {
		await seedConversation("live", { actualizadoEn: timestamp(800), leidoEn: { "resident-a": timestamp(100) } });
		const hook = mount(resident);
		expect(hook.current).toBe(1);

		await act(async () => {
			await setDoc(doc(db, "conversaciones", "live"), { leidoEn: { "resident-a": timestamp(800) } }, { merge: true });
		});
		expect(hook.current).toBe(0);

		hook.rerender({ uid: "resident-b", idComunidad: "community-a" });
		expect(hook.current).toBe(0);
		hook.unmount();
	});
});
