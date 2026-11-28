import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type AudioHarness = {
  context: AudioContext;
  oscillators: Array<{ type: string; frequency: { setValueAtTime: ReturnType<typeof vi.fn> }; connect: ReturnType<typeof vi.fn>; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }>;
  gains: Array<{ gain: { setValueAtTime: ReturnType<typeof vi.fn>; exponentialRampToValueAtTime: ReturnType<typeof vi.fn> }; connect: ReturnType<typeof vi.fn> }>;
};

function installAudioContext(state: 'suspended' | 'running' | 'closed' = 'running', resume = vi.fn().mockResolvedValue(undefined)): AudioHarness {
  const oscillators: AudioHarness['oscillators'] = [];
  const gains: AudioHarness['gains'] = [];
  const context = {
    state,
    currentTime: 12,
    destination: {},
    resume,
    createOscillator: vi.fn(() => {
      const oscillator = { type: '', frequency: { setValueAtTime: vi.fn() }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
      oscillators.push(oscillator);
      return oscillator;
    }),
    createGain: vi.fn(() => {
      const gain = { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() };
      gains.push(gain);
      return gain;
    }),
  } as unknown as AudioContext;
  const AudioContextMock = vi.fn(function AudioContextMock() { return context; });
  vi.stubGlobal('AudioContext', AudioContextMock);
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { AudioContext: AudioContextMock } });
  return { context, oscillators, gains };
}

describe('notificationSound', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stores the sound preference', async () => {
    const { isMessageSoundEnabled, setMessageSoundEnabled } = await import('../notificationSound');
    expect(isMessageSoundEnabled()).toBe(true);
    setMessageSoundEnabled(false);
    expect(isMessageSoundEnabled()).toBe(false);
  });

  it('does nothing when Web Audio is unavailable', async () => {
    const { unlockMessageSound, playMessageSound } = await import('../notificationSound');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
    expect(() => unlockMessageSound()).not.toThrow();
    expect(() => playMessageSound()).not.toThrow();
  });

  it('unlocks a suspended context and ignores a rejected resume', async () => {
    const { unlockMessageSound } = await import('../notificationSound');
    const resume = vi.fn().mockRejectedValue(new Error('gesture required'));
    installAudioContext('suspended', resume);
    expect(() => unlockMessageSound()).not.toThrow();
    await Promise.resolve();
    expect(resume).toHaveBeenCalledOnce();
  });

  it('plays two sine tones through the running context', async () => {
    const { playMessageSound } = await import('../notificationSound');
    const { context, oscillators, gains } = installAudioContext('running');
    playMessageSound();
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
    expect(context.createGain).toHaveBeenCalledTimes(2);
    expect(oscillators.map((oscillator) => oscillator.type)).toEqual(['sine', 'sine']);
    expect(oscillators.map((oscillator) => oscillator.start.mock.calls[0][0])).toEqual([12, 12.12]);
    expect(oscillators[0].stop).toHaveBeenCalledWith(12.11);
    expect(oscillators[1].stop.mock.calls[0][0]).toBeCloseTo(12.23);
    expect(gains[0].gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(1, 0.035, 12.015);
    expect(gains[1].gain.exponentialRampToValueAtTime.mock.calls[1][0]).toBe(0.0001);
    expect(gains[1].gain.exponentialRampToValueAtTime.mock.calls[1][1]).toBeCloseTo(12.22);
  });

  it('resumes a suspended context before playing and swallows resume failures', async () => {
    const { playMessageSound } = await import('../notificationSound');
    const { context, oscillators } = installAudioContext('suspended');
    playMessageSound();
    expect(context.resume).toHaveBeenCalledOnce();
    await Promise.resolve();
    expect(oscillators).toHaveLength(2);

    vi.resetModules();
    const { playMessageSound: playWithRejectedResume } = await import('../notificationSound');
    const rejected = installAudioContext('suspended', vi.fn().mockRejectedValue(new Error('blocked')));
    expect(() => playWithRejectedResume()).not.toThrow();
    await Promise.resolve();
    expect(rejected.context.createOscillator).not.toHaveBeenCalled();
  });
});
