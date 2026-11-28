// @vitest-environment jsdom
import { createRef } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RecaptchaV2, type RecaptchaV2Handle } from '@/components/RecaptchaV2';

describe('reCAPTCHA v2 widget', () => {
  afterEach(() => {
    cleanup();
    delete window.grecaptcha;
    document.getElementById('zerocode-recaptcha-enterprise')?.remove();
  });

  it('reports a script load event when the provider API is still unavailable', async () => {
    const onError = vi.fn();
    render(<RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />);
    const script = document.getElementById('zerocode-recaptcha-enterprise') as HTMLScriptElement;
    await act(async () => script.dispatchEvent(new Event('load')));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(script.isConnected).toBe(false);
    expect(onError).toHaveBeenCalledOnce();
  });

  it('replaces a script already marked as failed before loading the API again', async () => {
    const staleScript = document.createElement('script');
    staleScript.id = 'zerocode-recaptcha-enterprise';
    staleScript.dataset.loadFailed = 'true';
    document.head.append(staleScript);
    const onError = vi.fn();
    render(<RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />);
    const freshScript = document.getElementById('zerocode-recaptcha-enterprise') as HTMLScriptElement;
    expect(freshScript).not.toBe(staleScript);
    act(() => freshScript.dispatchEvent(new Event('error')));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(onError).toHaveBeenCalledOnce();
  });

  it('passes the solved token to the form and can reset the widget', async () => {
    let callbacks: Parameters<NonNullable<typeof window.grecaptcha>['render']>[1] | undefined;
    const reset = vi.fn();
    window.grecaptcha = {
      render: vi.fn((_container, options) => {
        callbacks = options;
        return 7;
      }),
      reset,
    };
    const onTokenChange = vi.fn();
    const ref = createRef<RecaptchaV2Handle>();

    render(
      <RecaptchaV2
        ref={ref}
        siteKey="public-site-key"
        onTokenChange={onTokenChange}
        onError={vi.fn()}
      />,
    );

    await vi.waitFor(() => {
      expect(screen.queryByText(/Cargando protección antispam/)).toBeNull();
    });
    expect(window.grecaptcha.render).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ sitekey: 'public-site-key' }));
    act(() => callbacks?.callback('verified-token'));
    expect(onTokenChange).toHaveBeenCalledWith('verified-token');

    act(() => ref.current?.reset());
    expect(reset).toHaveBeenCalledWith(7);
    expect(onTokenChange).toHaveBeenLastCalledWith('');
  });

  it('clears an expired token and reports widget errors', async () => {
    let callbacks: Parameters<NonNullable<typeof window.grecaptcha>['render']>[1] | undefined;
    window.grecaptcha = {
      render: vi.fn((_container, options) => {
        callbacks = options;
        return 3;
      }),
      reset: vi.fn(),
    };
    const onTokenChange = vi.fn();
    const onError = vi.fn();
    render(<RecaptchaV2 siteKey="public-site-key" onTokenChange={onTokenChange} onError={onError} />);
    await vi.waitFor(() => expect(screen.queryByText(/Cargando protección antispam/)).toBeNull());

    act(() => callbacks?.callback('token'));
    act(() => callbacks?.['expired-callback']());
    expect(onTokenChange).toHaveBeenNthCalledWith(1, 'token');
    expect(onTokenChange).toHaveBeenNthCalledWith(2, '');

    act(() => callbacks?.['error-callback']());
    expect(onError).toHaveBeenCalledOnce();
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('retries a failed script load and mounts the API when it succeeds', async () => {
    const onError = vi.fn();
    const { container } = render(
      <RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />,
    );
    const firstScript = document.getElementById('zerocode-recaptcha-enterprise') as HTMLScriptElement;
    expect(firstScript.src).toContain('recaptcha/enterprise.js');
    act(() => firstScript.dispatchEvent(new Event('error')));

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(onError).toHaveBeenCalledOnce();
    act(() => screen.getByRole('button', { name: 'Reintentar' }).click());

    const retryScript = document.getElementById('zerocode-recaptcha-enterprise') as HTMLScriptElement;
    expect(retryScript).not.toBe(firstScript);
    window.grecaptcha = { render: vi.fn(() => 9), reset: vi.fn() };
    await act(async () => retryScript.dispatchEvent(new Event('load')));
    await vi.waitFor(() => expect(screen.queryByText(/Cargando protección antispam/)).toBeNull());
    expect(window.grecaptcha.render).toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });

  it('reports a render failure and accepts a ready callback before rendering', async () => {
    const onError = vi.fn();
    const renderFailure = new Error('cannot render');
    window.grecaptcha = {
      render: vi.fn(() => { throw renderFailure; }),
      reset: vi.fn(),
    };
    const { rerender } = render(
      <RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />,
    );
    await screen.findByRole('alert');
    expect(onError).toHaveBeenCalledOnce();

    let ready: (() => void) | undefined;
    const enterpriseRender = vi.fn(() => 11);
    window.grecaptcha = {
      render: vi.fn(),
      reset: vi.fn(),
      enterprise: { ready: (callback) => { ready = callback; }, render: enterpriseRender, reset: vi.fn() },
    };
    rerender(<RecaptchaV2 siteKey="enterprise-key" onTokenChange={vi.fn()} onError={onError} />);
    await vi.waitFor(() => expect(ready).toBeTypeOf('function'));
    act(() => ready?.());
    expect(enterpriseRender).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ sitekey: 'enterprise-key' }));
  });

  it('reports an exception from the provider ready callback', async () => {
    const onError = vi.fn();
    window.grecaptcha = {
      ready: () => { throw new Error('provider initialization failed'); },
      render: vi.fn(() => 21),
      reset: vi.fn(),
    };
    render(<RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(window.grecaptcha.render).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnce();
  });

  it('resets an existing widget before retrying after a widget callback error', async () => {
    let callbacks: Parameters<NonNullable<typeof window.grecaptcha>['render']>[1] | undefined;
    const reset = vi.fn();
    let widgetCount = 0;
    window.grecaptcha = {
      render: vi.fn((_container, options) => {
        callbacks = options;
        widgetCount += 1;
        return widgetCount === 1 ? 7 : 8;
      }),
      reset,
    };
    const onError = vi.fn();
    render(<RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />);
    await vi.waitFor(() => expect(screen.queryByText(/Cargando protección antispam/)).toBeNull());
    act(() => callbacks?.['error-callback']());
    expect(await screen.findByRole('alert')).toBeTruthy();
    act(() => screen.getByRole('button', { name: 'Reintentar' }).click());
    expect(reset).toHaveBeenCalledWith(7);
    await vi.waitFor(() => expect(screen.queryByText(/Cargando protección antispam/)).toBeNull());
    expect(window.grecaptcha.render).toHaveBeenCalledTimes(2);
    expect(onError).toHaveBeenCalledOnce();
  });

  it('does not mount after unmount while script loading is pending', async () => {
    const onError = vi.fn();
    const { unmount } = render(
      <RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={onError} />,
    );
    const renderApi = vi.fn(() => 12);
    unmount();
    window.grecaptcha = { render: renderApi, reset: vi.fn() };
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(renderApi).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('uses an already existing script instead of adding a duplicate', async () => {
    const script = document.createElement('script');
    script.id = 'zerocode-recaptcha-enterprise';
    document.head.append(script);
    let ready: (() => void) | undefined;
    const renderApi = vi.fn(() => 13);
    window.grecaptcha = {
      ready: (callback) => { ready = callback; },
      render: renderApi,
      reset: vi.fn(),
    };

    render(<RecaptchaV2 siteKey="public-site-key" onTokenChange={vi.fn()} onError={vi.fn()} />);
    expect(document.querySelectorAll('#zerocode-recaptcha-enterprise')).toHaveLength(1);
    await vi.waitFor(() => expect(ready).toBeTypeOf('function'));
    act(() => ready?.());
    expect(renderApi).toHaveBeenCalledOnce();
  });
});
