import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WhatsAppButton from '../../../src/components/common/WhatsAppButton';

describe('WhatsAppButton', () => {
  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(window, 'IntersectionObserver');
    vi.unstubAllGlobals();
  });

  it('keeps the safe WhatsApp link visible when there is no contact callout', () => {
    render(<WhatsAppButton />);
    const link = screen.getByRole('link', { name: 'Consultar por WhatsApp' });
    expect(link).toHaveAttribute('href', expect.stringContaining('https://wa.me/34912622712?text='));
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).not.toHaveAttribute('hidden');
  });

  it('hides while the contact callout is visible and restores on exit', () => {
    const callout = document.createElement('section');
    callout.className = 'zd-callout';
    document.body.append(callout);
    let onEntries: IntersectionObserverCallback | undefined;
    const disconnect = vi.fn();
    class MockIntersectionObserver {
      readonly root = null;
      readonly rootMargin = '0px';
      readonly thresholds = [0.1];
      constructor(callback: IntersectionObserverCallback) { onEntries = callback; }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = disconnect;
      takeRecords = () => [];
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: MockIntersectionObserver });

    const { unmount } = render(<WhatsAppButton />);
    const link = screen.getByRole('link', { name: 'Consultar por WhatsApp' });
    act(() => onEntries?.([{ isIntersecting: true, target: callout } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(link).toHaveAttribute('hidden');
    act(() => onEntries?.([{ isIntersecting: false, target: callout } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(link).not.toHaveAttribute('hidden');

    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    callout.remove();
  });
});
