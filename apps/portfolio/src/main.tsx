import React from 'react';
import ReactDOM from 'react-dom/client';
import 'sileo/styles.css';
import './styles/index.css';
import { Providers } from './app/providers';
import { Router } from './app/router';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CookieConsent } from './components/CookieConsent';
// import { Toaster } from 'sileo';
import './i18n/config';
import { z } from 'zod';

// Appearance is a build option; routing and service configuration are shared.
document.documentElement.dataset.zeroAppearance =
  import.meta.env.VITE_ZERO_APPEARANCE === 'classic' ? 'classic' : 'patriota';

// Keep Zod validation compatible with the site's strict CSP, which forbids eval.
z.config({ jitless: true });

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

// React clears an existing root through innerHTML, which Trusted Types blocks.
rootElement.replaceChildren();

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Providers>
        <Router />
        <CookieConsent />
      </Providers>
    </ErrorBoundary>
  </React.StrictMode>,
);
