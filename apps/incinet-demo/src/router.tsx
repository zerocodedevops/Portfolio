import { createHashHistory, createRouter, createRoute, createRootRoute, redirect } from '@tanstack/react-router';
import { useAuthStore } from './store/auth.store';

import { lazy, Suspense } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { PageLoader } from './components/ui/PageLoader';

const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const LegalTermsPage = lazy(() => import('./pages/LegalTermsPage').then(m => ({ default: m.LegalTermsPage })));
const IncidentsPage = lazy(() => import('./pages/IncidentsPage').then(m => ({ default: m.IncidentsPage })));
const ControlRoomPage = lazy(() => import('./pages/ControlRoomPage').then(m => ({ default: m.ControlRoomPage })));
const MapPage = lazy(() => import('./pages/MapPage').then(m => ({ default: m.MapPage })));
const ScheduledMaintenancePage = lazy(() => import('./pages/ScheduledMaintenancePage').then(m => ({ default: m.ScheduledMaintenancePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then(m => ({ default: m.AdminPage })));
const MaintenanceCalendarPage = lazy(() => import('./pages/MaintenanceCalendarPage').then(m => ({ default: m.MaintenanceCalendarPage })));

function requireAuth() {
  const { token, user, legalAccepted } = useAuthStore.getState();
  if (!token || !user) {
    throw redirect({ to: '/login' });
  }
  if (!legalAccepted) {
    throw redirect({ to: '/legal-disclaimer' });
  }
}

function RouteError({ error }: { error: unknown }) {
  const msg = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  return (
    <div className="p-8 bg-[#14161A] text-[#E4E6EB] h-full flex flex-col gap-4">
      <div className="text-[#DC4C3E] font-bold text-lg">Error al cargar la página</div>
      <div className="text-sm text-[#8B8FA8] font-mono bg-[#1E2126] p-4 rounded border border-[#2A2D35] break-all">{msg}</div>
      {stack && (
        <pre className="text-xs text-[#55596B] bg-[#1E2126] p-4 rounded border border-[#2A2D35] overflow-auto max-h-64">{stack}</pre>
      )}
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-[#3B82C4] text-white rounded text-sm w-fit cursor-pointer"
      >
        Recargar página
      </button>
    </div>
  );
}

const rootRoute = createRootRoute({
  errorComponent: ({ error }) => (
    <div className="p-6 bg-[#14161A] text-[#DC4C3E] h-screen flex flex-col justify-center items-center">
      <h2 className="text-xl font-bold mb-2">Error de navegación</h2>
      <p className="text-sm text-[#8B8FA8] mb-4">{(error as Error)?.message ?? String(error)}</p>
      <a href="#/login" className="px-4 py-2 bg-[#3B82C4] text-white rounded text-xs">Volver a Login</a>
    </div>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <LoginPage />
    </Suspense>
  ),
});

const legalDisclaimerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/legal-disclaimer',
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <LegalTermsPage />
    </Suspense>
  ),
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  beforeLoad: requireAuth,
  component: AppLayout,
  errorComponent: RouteError,
});

// Ruta raíz '/' -> Sala de Control (Página de Inicio del sistema)
const homeControlRoomRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <ControlRoomPage />
    </Suspense>
  ),
});

// Alias '/control-room'
const controlRoomRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/control-room',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <ControlRoomPage />
    </Suspense>
  ),
});

// Alias '/dashboard' para redirigir a la página de inicio
const dashboardRedirectRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/dashboard',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <ControlRoomPage />
    </Suspense>
  ),
});

const incidentsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/incidents',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <IncidentsPage />
    </Suspense>
  ),
});

const mapRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/map',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <MapPage />
    </Suspense>
  ),
});

const scheduledMaintenanceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/scheduled-maintenance',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <ScheduledMaintenancePage />
    </Suspense>
  ),
});

const adminRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/admin',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <AdminPage />
    </Suspense>
  ),
});

const maintenanceCalendarRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/maintenance-calendar',
  errorComponent: RouteError,
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <MaintenanceCalendarPage />
    </Suspense>
  ),
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  legalDisclaimerRoute,
  appRoute.addChildren([
    homeControlRoomRoute,
    controlRoomRoute,
    dashboardRedirectRoute,
    incidentsRoute,
    mapRoute,
    scheduledMaintenanceRoute,
    adminRoute,
    maintenanceCalendarRoute,
  ]),
]);

export const router = createRouter({ routeTree, history: createHashHistory() });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
