import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { describe, expect, it } from 'vitest';
import CookiesPolicy from '../../../src/pages/legal/CookiesPolicy';
import LegalNotice from '../../../src/pages/legal/LegalNotice';
import PrivacyPolicy from '../../../src/pages/legal/PrivacyPolicy';

const legalPages = [
  { name: 'cookies', title: 'Cookies | ZeroDelay', heading: 'Política de cookies', Component: CookiesPolicy },
  { name: 'legal notice', title: 'Aviso legal | ZeroDelay', heading: 'Aviso legal', Component: LegalNotice },
  { name: 'privacy', title: 'Privacidad | ZeroDelay', heading: 'Política de privacidad', Component: PrivacyPolicy },
];

describe.each(legalPages)('ZeroDelay $name page', ({ title, heading, Component }) => {
  it('renders its legal content, contact path, and page metadata', async () => {
    render(<HelmetProvider><Component /></HelmetProvider>);

    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'info@zerodelay.es' })).toHaveAttribute('href', 'mailto:info@zerodelay.es');
    await waitFor(() => expect(document.title).toBe(title));
    expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content');
  });
});
