import clsx from 'clsx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { Avatar, Button, ConfirmDialog, Select } from '@/components/ui';
import { userName } from '@/domain/state';
import { useCurrentUser } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';

export function TopNav() {
  const { t } = useTranslation();
  const me = useCurrentUser();
  const users = useOnboarding((s) => s.users);
  const setCurrentUser = useOnboarding((s) => s.setCurrentUser);
  const resetDemo = useOnboarding((s) => s.resetDemo);
  const logout = useOnboarding((s) => s.logout);
  // Until the admin confirms the feature selection, the features form is the only page.
  const confirmed = useOnboarding((s) => Boolean(s.featuresConfirmedAt));
  const gated = me.isAdmin && !confirmed;
  const [confirmReset, setConfirmReset] = useState(false);

  const links = gated
    ? []
    : [
        { to: '/', label: t('Overview'), end: true },
        ...(me.isAdmin
          ? [
              { to: '/features', label: t('Features') },
              { to: '/team', label: t('Team & assignments') },
            ]
          : []),
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-gs-lightest bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-10 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
            360
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-semibold text-secondary">OneTeam360</span>
            <span className="block text-xs text-gs-medium">{t('Account onboarding')}</span>
          </span>
        </NavLink>
        <nav className="flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                clsx(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-primary-soft text-primary-variant' : 'text-gs-medium hover:text-secondary',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-md border border-dashed border-primary-disabled bg-primary-soft/40 py-1 pr-1 pl-2">
            <span className="hidden text-xs font-semibold tracking-wide text-primary-variant uppercase md:inline">
              {t('Dev: act as')}
            </span>
            <Avatar name={userName(me)} size="sm" />
            <Select
              aria-label={t('Switch user')}
              className="h-8 w-44 py-0 text-xs"
              value={me.id}
              onChange={(e) => {
                setCurrentUser(e.target.value);
                const u = users.find((x) => x.id === e.target.value);
                toast.info(t('Now acting as {{name}}', { name: userName(u) }));
              }}
              options={users.map((u) => ({
                value: u.id,
                label: `${userName(u)}${u.isAdmin ? ' (admin)' : ''}`,
              }))}
            />
          </div>
          <Button variant="ghost" size="sm" icon="refresh" onClick={() => setConfirmReset(true)}>
            <span className="hidden lg:inline">{t('Reset demo')}</span>
          </Button>
          <Button variant="ghost" size="sm" icon="arrowRight" onClick={logout}>
            <span className="hidden lg:inline">{t('Sign out')}</span>
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmReset}
        title={t('Reset demo?')}
        message={t('This clears every change and restores the seeded tenant data.')}
        confirmLabel={t('Reset')}
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemo();
          setConfirmReset(false);
          toast.success(t('Demo reset.'));
        }}
      />
    </header>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-secondary">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm text-gs-medium">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
