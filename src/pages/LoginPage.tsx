import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, FormField, Input } from '@/components/ui';
import { useOnboarding } from '@/store/onboarding';

/** Mock login: any non-empty username and password sign in as the primary admin. */
export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const authenticated = useOnboarding((s) => s.authenticated);
  const login = useOnboarding((s) => s.login);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (authenticated) return <Navigate to="/" replace />;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!username.trim() || !password) return;
    login(username.trim());
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-gs-bg px-4 py-16">
      <Card className="w-full max-w-sm">
        <form className="flex flex-col gap-5 p-6" onSubmit={onSubmit} noValidate>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-10 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
              360
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold text-secondary">OneTeam360</span>
              <span className="block text-xs text-gs-medium">{t('Account onboarding')}</span>
            </span>
          </div>
          <h1 className="text-xl font-semibold text-secondary">{t('Sign in')}</h1>
          <FormField
            label="Username"
            required
            error={submitted && !username.trim() ? 'Enter a username.' : undefined}
          >
            <Input
              autoComplete="username"
              autoFocus
              value={username}
              invalid={submitted && !username.trim()}
              onChange={(e) => setUsername(e.target.value)}
            />
          </FormField>
          <FormField
            label="Password"
            required
            error={submitted && !password ? 'Enter a password.' : undefined}
          >
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              invalid={submitted && !password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormField>
          <Button type="submit" className="w-full justify-center">
            {t('Sign in')}
          </Button>
          <Alert tone="info">{t('Demo: any username and password sign you in as the admin.')}</Alert>
        </form>
      </Card>
    </div>
  );
}
