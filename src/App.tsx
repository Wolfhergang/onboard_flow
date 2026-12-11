import { useEffect } from 'react';
import { Navigate, Outlet, createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom';
import { TopNav } from '@/components/layout/TopNav';
import { Toaster } from '@/components/ui';
import { DevUiPage } from '@/pages/DevUiPage';
import { FeaturePickerPage } from '@/pages/FeaturePickerPage';
import { LoginPage } from '@/pages/LoginPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { StepPage } from '@/pages/StepPage';
import { TeamPage } from '@/pages/TeamPage';
import { useCurrentUser, useIsAdmin } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';

/** Signed-out users go to /login; an admin who hasn't confirmed features yet only gets the features form. */
function AuthGate() {
  const authenticated = useOnboarding((s) => s.authenticated);
  const confirmed = useOnboarding((s) => Boolean(s.featuresConfirmedAt));
  const me = useCurrentUser();
  const { pathname } = useLocation();
  if (!authenticated) return <Navigate to="/login" replace />;
  if (me.isAdmin && !confirmed && pathname !== '/features') return <Navigate to="/features" replace />;
  return <Layout />;
}

function Layout() {
  const sweepLocks = useOnboarding((s) => s.sweepLocks);
  useEffect(() => {
    sweepLocks();
    const t = setInterval(sweepLocks, 15_000);
    return () => clearInterval(t);
  }, [sweepLocks]);

  // Keep tabs in sync: the persisted store is shared through localStorage.
  useEffect(() => {
    // Each tab keeps its own "acting as" user.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'ot360-onboarder') return;
      const me = useOnboarding.getState().currentUserId;
      void Promise.resolve(useOnboarding.persist.rehydrate()).then(() => {
        const s = useOnboarding.getState();
        if (s.users.some((u) => u.id === me)) s.setCurrentUser(me);
      });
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

function AdminOnly({ children }: { children: React.ReactNode }) {
  return useIsAdmin() ? <>{children}</> : <Navigate to="/" replace />;
}

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <AuthGate />,
    children: [
      { path: '/', element: <OverviewPage /> },
      { path: '/features', element: <AdminOnly><FeaturePickerPage /></AdminOnly> },
      { path: '/team', element: <AdminOnly><TeamPage /></AdminOnly> },
      { path: '/steps/:stepId', element: <StepPage /> },
      { path: '/dev/ui', element: <DevUiPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
