import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { login as platformLogin } from '@/api/auth';
import { Alert, Button, Card, FormField, Input } from '@/components/ui';
import { useIsSignedIn } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';

/** Signs in with the OneTeam360 login endpoint (email + password, as in the OT360 app). */
export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signedIn = useIsSignedIn();
  const login = useOnboarding((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  if (signedIn) return <Navigate to="/" replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(undefined);
    if (!email.trim() || !password) return;
    setPending(true);
    try {
      login(await platformLogin(email.trim(), password));
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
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
          {error && <Alert tone="error">{error}</Alert>}
          <FormField
            label="Email"
            required
            error={submitted && !email.trim() ? 'Enter your email.' : undefined}
          >
            <Input
              type="email"
              autoComplete="username"
              autoFocus
              value={email}
              invalid={submitted && !email.trim()}
              onChange={(e) => setEmail(e.target.value)}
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
          <Button type="submit" className="w-full justify-center" disabled={pending}>
            {pending ? t('Signing in…') : t('Sign in')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
