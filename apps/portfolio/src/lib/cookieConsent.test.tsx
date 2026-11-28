// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CookieConsent } from '@/components/CookieConsent';
import {
  COOKIE_CONSENT_KEY,
  readCookieConsent,
  saveCookieConsent,
  type CookieConsent as CookieConsentValue,
} from '@/lib/cookieConsent';

describe('cookie preferences', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('allows visitors to reject optional measurement', () => {
    render(<CookieConsent />);

    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));

    expect(JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY) ?? 'null')).toMatchObject({
      necessary: true,
      analytics: false,
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('allows visitors to save their optional measurement preference', () => {
    render(<CookieConsent />);
    fireEvent.click(screen.getByRole('button', { name: 'Configurar' }));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar preferencias' }));

    expect(JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY) ?? 'null').analytics).toBe(true);
  });
});

describe('cookie consent storage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('accepts only complete consent records with a parseable timestamp', () => {
    expect(readCookieConsent()).toBeNull();

    const savedAt = '2026-11-25T12:00:00.000Z';
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      necessary: true,
      analytics: true,
      savedAt,
    }));
    expect(readCookieConsent()).toEqual({ necessary: true, analytics: true, savedAt });

    const invalidRecords: unknown[] = [
      null,
      { necessary: false, analytics: true, savedAt },
      { necessary: true, analytics: 'yes', savedAt },
      { necessary: true, analytics: true },
      { necessary: true, analytics: false, savedAt: 'not-a-date' },
    ];
    for (const record of invalidRecords) {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
      expect(readCookieConsent()).toBeNull();
    }

    localStorage.setItem(COOKIE_CONSENT_KEY, '{invalid json');
    expect(readCookieConsent()).toBeNull();
  });

  it('fails closed when reading browser storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is unavailable');
    });

    expect(readCookieConsent()).toBeNull();
  });

  it('saves a timestamped preference and dispatches its change event', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-25T12:34:56.000Z'));
    const listener = vi.fn();
    window.addEventListener('zerocode:cookie-consent', listener);

    const consent = saveCookieConsent(true);

    expect(consent).toEqual({
      necessary: true,
      analytics: true,
      savedAt: '2026-11-25T12:34:56.000Z',
    });
    expect(JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY) ?? 'null')).toEqual(consent);
    expect(listener).toHaveBeenCalledOnce();
    expect((listener.mock.calls[0]?.[0] as CustomEvent<CookieConsentValue>).detail).toEqual(consent);
    window.removeEventListener('zerocode:cookie-consent', listener);
  });

  it('still notifies the page when saving is blocked by the browser', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is unavailable');
    });
    const listener = vi.fn();
    window.addEventListener('zerocode:cookie-consent', listener);

    const consent = saveCookieConsent(false);

    expect(consent.analytics).toBe(false);
    expect(listener).toHaveBeenCalledOnce();
    expect((listener.mock.calls[0]?.[0] as CustomEvent<CookieConsentValue>).detail).toEqual(consent);
    window.removeEventListener('zerocode:cookie-consent', listener);
  });
});
