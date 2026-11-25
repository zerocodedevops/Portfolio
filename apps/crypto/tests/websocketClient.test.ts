import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BinanceWebSocketClient,
  getWebSocketClient,
} from "../utils/websocketClient";

class FakeWebSocket {
  static readonly OPEN = 1;
  static instances: FakeWebSocket[] = [];
  static shouldThrow = false;

  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: (() => void) | null = null;

  constructor(readonly url: string) {
    if (FakeWebSocket.shouldThrow) throw new Error("socket unavailable");
    FakeWebSocket.instances.push(this);
  }

  open() {
    this.readyState = FakeWebSocket.OPEN;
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
  FakeWebSocket.instances = [];
  FakeWebSocket.shouldThrow = false;
  vi.restoreAllMocks();
});

describe("BinanceWebSocketClient", () => {
  it("connects once, notifies listeners, formats ticker messages, and removes listeners", () => {
    vi.stubGlobal("WebSocket", FakeWebSocket);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const client = new BinanceWebSocketClient(["bitcoin", "unknown"]);
    const messages = vi.fn();
    const connected = vi.fn();
    const disconnected = vi.fn();
    const errors = vi.fn();
    client.addMessageListener(messages);
    client.addConnectListener(connected);
    client.addDisconnectListener(disconnected);
    client.addErrorListener(errors);

    client.connect();
    client.connect();
    expect(FakeWebSocket.instances).toHaveLength(1);
    const socket = FakeWebSocket.instances[0];
    expect(socket.url).toContain("streams=btcusdt@ticker");
    expect(client.isConnected()).toBe(false);

    socket.open();
    expect(client.isConnected()).toBe(true);
    expect(connected).toHaveBeenCalledTimes(1);

    const lateListener = vi.fn();
    client.addConnectListener(lateListener);
    client.connect();
    expect(lateListener).toHaveBeenCalledTimes(1);

    socket.send({
      stream: "btcusdt@ticker",
      data: { s: "BTCUSDT", p: "2", P: "3", c: "100", v: "4", q: "400" },
    });
    expect(messages).toHaveBeenCalledWith({
      symbol: "BTCUSDT",
      priceChange: "2",
      priceChangePercent: "3",
      lastPrice: "100",
      volume: "4",
      quoteVolume: "400",
    });
    socket.send({ stream: "btcusdt@ticker" });
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    socket.onmessage?.({ data: "not-json" } as MessageEvent);
    expect(debug).toHaveBeenCalled();

    const error = new Event("error");
    socket.onerror?.(error);
    expect(errors).toHaveBeenCalledWith(error);
    client.removeMessageListener(messages);
    client.removeConnectListener(connected);
    client.removeDisconnectListener(disconnected);
    client.removeErrorListener(errors);
    socket.onclose?.();
    expect(disconnected).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
  });

  it("retries with a bounded backoff, then stops after the retry limit", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("WebSocket", FakeWebSocket);
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    const client = new BinanceWebSocketClient(["bitcoin"]);
    client.connect();

    for (let attempt = 1; attempt <= 6; attempt += 1) {
      FakeWebSocket.instances.at(-1)?.close();
      if (attempt <= 5) {
        await vi.advanceTimersByTimeAsync(3000 * attempt);
        expect(FakeWebSocket.instances).toHaveLength(attempt + 1);
      }
    }

    expect(vi.getTimerCount()).toBe(0);
    client.disconnect();
    client.disconnect();
  });

  it("handles socket construction failures and reuses its singleton", () => {
    vi.stubGlobal("WebSocket", FakeWebSocket);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const client = new BinanceWebSocketClient(["bitcoin"]);
    FakeWebSocket.shouldThrow = true;
    client.connect();
    client.disconnect();
    expect(error).toHaveBeenCalledWith("💥 Failed to create WebSocket:", expect.any(Error));
    expect(client.isConnected()).toBe(false);

    FakeWebSocket.shouldThrow = false;
    const first = getWebSocketClient();
    expect(getWebSocketClient()).toBe(first);
  });
});
