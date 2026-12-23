import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, Outlet, createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom';
import { TopNav } from '@/components/layout/TopNav';
import { Toaster } from '@/components/ui';
import { DevUiPage } from '@/pages/DevUiPage';
import { FeaturePickerPage } from '@/pages/FeaturePickerPage';
import { LoginPage } from '@/pages/LoginPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { StepPage } from '@/pages/StepPage';
import { prefetchCatalogs } from '@/store/catalogs';
import { useIsSignedIn } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';

/** Signed-out users go to /login; until features are confirmed the admin only gets the features form. */
function AuthGate() {
  const signedIn = useIsSignedIn();
  const confirmed = useOnboarding((s) => Boolean(s.featuresConfirmedAt));
  const { pathname } = useLocation();
  if (!signedIn) return <Navigate to="/login" replace />;
  if (!confirmed && pathname !== '/features') return <Navigate to="/features" replace />;
  return <Layout />;
}

function Layout() {
  // Warm the catalog cache once per session so every step opens with its lists ready.
  const queryClient = useQueryClient();
  const token = useOnboarding((s) => s.token);
  useEffect(() => {
    if (token) prefetchCatalogs(queryClient);
  }, [queryClient, token]);

  // Keep tabs in sync: the persisted store is shared through localStorage.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'ot360-onboarder') return;
      void useOnboarding.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <div className="min-h-full">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <AuthGate />,
    children: [
      { path: '/', element: <OverviewPage /> },
      { path: '/features', element: <FeaturePickerPage /> },
      { path: '/steps/:stepId', element: <StepPage /> },
      { path: '/dev/ui', element: <DevUiPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
