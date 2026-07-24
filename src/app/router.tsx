import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '@components/AppShell';
import { HomePage } from '@features/home/HomePage';
import { OnboardingPage } from '@features/onboarding/OnboardingPage';
import { CookbookPage } from '@features/cookbook/CookbookPage';
import { DishFormPage } from '@features/cookbook/DishFormPage';
import { DishDetailPage } from '@features/cookbook/DishDetailPage';
import { DrawArenaPage } from '@features/draw/DrawArenaPage';
import { DrawResultPage } from '@features/draw/DrawResultPage';
import { CookingPage } from '@features/cooking/CookingPage';
import { HistoryPage, HistoryDetailPage } from '@features/history/HistoryPage';

const ProgressPage = lazy(() => import('@features/progression/ProgressPage'));
const SettingsPage = lazy(() => import('@features/settings/SettingsPage'));

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="muted">Loading…</p>}>{children}</Suspense>;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

const router = createBrowserRouter([
  { path: '/onboarding', element: <Shell><OnboardingPage /></Shell> },
  { path: '/', element: <Shell><HomePage /></Shell> },
  { path: '/cookbook', element: <Shell><CookbookPage /></Shell> },
  { path: '/cookbook/new', element: <Shell><DishFormPage mode="new" /></Shell> },
  { path: '/cookbook/:dishId', element: <Shell><DishDetailPage /></Shell> },
  { path: '/cookbook/:dishId/edit', element: <Shell><DishFormPage mode="edit" /></Shell> },
  { path: '/draw', element: <Shell><DrawArenaPage /></Shell> },
  { path: '/draw/result/:drawId', element: <Shell><DrawResultPage /></Shell> },
  { path: '/cook/:sessionId', element: <Shell><CookingPage /></Shell> },
  { path: '/history', element: <Shell><HistoryPage /></Shell> },
  { path: '/history/:sessionId', element: <Shell><HistoryDetailPage /></Shell> },
  { path: '/progress', element: <Shell><Lazy><ProgressPage /></Lazy></Shell> },
  { path: '/settings', element: <Shell><Lazy><SettingsPage /></Lazy></Shell> },
  { path: '*', element: <Shell><NotFound /></Shell> },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' });

function NotFound() {
  return (
    <div className="card stack">
      <h1>Page not found</h1>
      <a className="btn btn-primary" href="/">
        Go home
      </a>
    </div>
  );
}

export function AppRouter() {
  return <RouterProvider router={router} />;
}
