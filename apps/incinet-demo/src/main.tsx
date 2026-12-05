import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { demoEvents } from './api/client';
import { useAuthStore } from './store/auth.store';
import { router } from './router';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000, // 30s
    },
  },
});

demoEvents.addEventListener('changed', () => void queryClient.invalidateQueries());
useAuthStore.subscribe((state, previous) => {
  if (!state.isAuthenticated && previous.isAuthenticated) queryClient.clear();
});
window.addEventListener('pagehide', () => useAuthStore.getState().logout());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) void router.navigate({ to: '/login', replace: true });
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>,
);
