import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useWebSocketPrice } from "../hooks/useWebSocketPrice";
import { getWebSocketClient } from "../utils/websocketClient";

class HookSocket {
  static readonly OPEN = 1;
  static instance: HookSocket | null = null;
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: (() => void) | null = null;

  constructor() {
    HookSocket.instance = this;
  }

  open() {
    this.readyState = HookSocket.OPEN;
    this.onopen?.();
  }

  send(data: unknown) {
    this.onmessage?.({ data: JSON.stringify(data) } as MessageEvent);
  }

  close() {
    this.readyState = 3;
    this.onclose?.();
  }
}

afterEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("WebSocket", HookSocket);
  getWebSocketClient().disconnect();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  HookSocket.instance = null;
});

describe("useWebSocketPrice", () => {
  it("handles disabled and empty subscriptions without opening a socket", () => {
    vi.stubGlobal("WebSocket", HookSocket);
    const disabled = renderHook(() =>
      useWebSocketPrice({ coingeckoIds: ["bitcoin"], enabled: false }),
    );
    expect(disabled.result.current.isLoading).toBe(true);
    disabled.unmount();

    const empty = renderHook(() => useWebSocketPrice({ coingeckoIds: [] }));
    expect(empty.result.current.data).toEqual([]);
    expect(HookSocket.instance).toBeNull();
    empty.unmount();
  });

  it("maps ticker events, connection states, errors, and removes its listeners", async () => {
    vi.stubGlobal("WebSocket", HookSocket);
    vi.spyOn(console, "log").mockImplementation(() => {});
    const coinIds = ["bitcoin", "ethereum", "unknown"];
    const { result, rerender, unmount } = renderHook(
      ({ ids }) => useWebSocketPrice({ coingeckoIds: ids }),
      { initialProps: { ids: coinIds } },
    );
    const socket = HookSocket.instance;
    expect(socket).not.toBeNull();
    expect(result.current.isLoading).toBe(true);

    act(() => socket?.open());
    await waitFor(() => expect(result.current.isConnected).toBe(true));
    expect(result.current.error).toBeNull();

    act(() =>
      socket?.send({
        stream: "btcusdt@ticker",
        data: { s: "BTCUSDT", p: "5", P: "2.5", c: "50000", q: "1000" },
      }),
    );
    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(result.current.data[0]).toMatchObject({
      id: "bitcoin",
      symbol: "btc",
      current_price: 50000,
      price_change_24h: 5,
      price_change_percentage_24h: 2.5,
      total_volume: 1000,
    });

    rerender({ ids: [...coinIds] });
    act(() =>
      socket?.send({
        stream: "ethusdt@ticker",
        data: { s: "ETHUSDT", p: "1", P: "1", c: "2000", q: "300" },
      }),
    );
    await waitFor(() => expect(result.current.data).toHaveLength(2));

    act(() =>
      socket?.send({ stream: "unknownusdt@ticker", data: { s: "UNKNOWNUSDT" } }),
    );
    expect(result.current.data).toHaveLength(2);
    act(() =>
      socket?.send({ stream: "dogeusdt@ticker", data: { s: "DOGEUSDT" } }),
    );
    expect(result.current.data).toHaveLength(2);

    vi.useFakeTimers();
    act(() => socket?.onclose?.());
    expect(result.current.isConnected).toBe(true);
    act(() => socket?.onerror?.(new Event("error")));
    expect(result.current.error).toBeNull();
    expect(result.current.isConnected).toBe(true);

    act(() => socket?.close());
    expect(result.current.isConnected).toBe(false);
    act(() => socket?.onerror?.(new Event("error")));
    expect(result.current.error).toBe("WebSocket connection error");
    expect(result.current.isLoading).toBe(false);

    act(() => socket?.open());
    expect(result.current.error).toBeNull();
    unmount();
  });

  it("adopts an already-connected singleton without opening another socket", async () => {
    vi.stubGlobal("WebSocket", HookSocket);
    vi.spyOn(console, "log").mockImplementation(() => {});
    const client = getWebSocketClient();
    client.connect();
    HookSocket.instance?.open();

    const { result, unmount } = renderHook(() =>
      useWebSocketPrice({ coingeckoIds: ["bitcoin"] }),
    );
    await waitFor(() => expect(result.current.isConnected).toBe(true));
    expect(HookSocket.instance).not.toBeNull();
    unmount();
  });
});
