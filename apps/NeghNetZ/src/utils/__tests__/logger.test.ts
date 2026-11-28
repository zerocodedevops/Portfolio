import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.restoreAllMocks();
});

describe('logger', () => {
  it('forwards every level with its original arguments in development', async () => {
    vi.stubEnv('DEV', true);
    vi.resetModules();
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const { logger } = await import('../logger');
    const args = ['message', { detail: 1 }];

    logger.log(...args);
    logger.info(...args);
    logger.warn(...args);
    logger.error(...args);
    logger.debug(...args);

    expect(log).toHaveBeenCalledWith(...args);
    expect(info).toHaveBeenCalledWith(...args);
    expect(warn).toHaveBeenCalledWith(...args);
    expect(error).toHaveBeenCalledWith(...args);
    expect(debug).toHaveBeenCalledWith(...args);
  });

  it('suppresses non-error levels in production while keeping errors visible', async () => {
    vi.stubEnv('DEV', false);
    vi.resetModules();
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const { default: logger } = await import('../logger');

    logger.log('hidden log');
    logger.info('hidden info');
    logger.warn('hidden warning');
    logger.debug('hidden debug');
    logger.error('visible error');

    expect(log).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(debug).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith('visible error');
  });
});
