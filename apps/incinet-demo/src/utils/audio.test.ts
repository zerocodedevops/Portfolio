import { describe, it, expect, vi, beforeEach } from "vitest";
import { playAlertSound } from "./audio";

// Mock mínimo de Web Audio API
function createAudioContextMock() {
  const osc = {
    type: "sine" as OscillatorType,
    frequency: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  };
  return {
    currentTime: 0,
    createOscillator: vi.fn(() => osc),
    createGain: vi.fn(() => gain),
    destination: {},
    _osc: osc,
    _gain: gain,
  };
}

// AudioContext necesita ser una clase constructible — usamos una función normal
function makeAudioContextConstructor(ctx: ReturnType<typeof createAudioContextMock>) {
  return function MockAudioContext() {
    return ctx;
  };
}

describe("playAlertSound", () => {
  let mockCtx: ReturnType<typeof createAudioContextMock>;

  beforeEach(() => {
    mockCtx = createAudioContextMock();
    vi.stubGlobal("AudioContext", makeAudioContextConstructor(mockCtx));
  });

  it("no lanza si window es undefined (SSR)", () => {
    const original = globalThis.window;
    // @ts-expect-error - simulamos SSR
    delete globalThis.window;
    expect(() => playAlertSound()).not.toThrow();
    globalThis.window = original;
  });

  it("invoca createOscillator y createGain al reproducir sonido", () => {
    playAlertSound("alarma");
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(1);
    expect(mockCtx.createGain).toHaveBeenCalledTimes(1);
  });

  it("configura tipo sawtooth para tono critica", () => {
    playAlertSound("critica");
    expect(mockCtx._osc.type).toBe("sawtooth");
  });

  it("configura tipo sawtooth para tono sabotaje", () => {
    playAlertSound("sabotaje");
    expect(mockCtx._osc.type).toBe("sawtooth");
  });

  it("configura tipo sine para tono alarma", () => {
    playAlertSound("alarma");
    expect(mockCtx._osc.type).toBe("sine");
  });

  it("usa tipo sine por defecto (sin argumento)", () => {
    playAlertSound();
    expect(mockCtx._osc.type).toBe("sine");
  });

  it("llama osc.start y osc.stop para todos los tipos", () => {
    (["critica", "alarma", "sabotaje"] as const).forEach((type) => {
      const ctx = createAudioContextMock();
      vi.stubGlobal("AudioContext", makeAudioContextConstructor(ctx));
      playAlertSound(type);
      expect(ctx._osc.start).toHaveBeenCalledTimes(1);
      expect(ctx._osc.stop).toHaveBeenCalledTimes(1);
    });
  });

  it("no lanza si AudioContext no está disponible", () => {
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("webkitAudioContext", undefined);
    expect(() => playAlertSound("alarma")).not.toThrow();
  });
});
