import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/TopNav';
import { StatusBadge, StepNumber } from '@/components/StepBits';
import { Alert, AvatarStack, Button, Card, EmptyState, Icon, ProgressBar } from '@/components/ui';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { blockingSteps, canViewStep, progress, stepStatus } from '@/domain/logic/derive';
import { userName } from '@/domain/state';
import { useCurrentUser, useDerivedSteps } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';

export function OverviewPage() {
  const { t } = useTranslation();
  const data = useOnboarding();
  const me = useCurrentUser();
  const derived = useDerivedSteps();
  const visible = derived.filter((s) => canViewStep(data, me, s));
  const p = progress(data, me.isAdmin ? undefined : visible);
  const nameOf = (id: string) => userName(data.users.find((u) => u.id === id));
  const unassigned = derived.filter((s) => !data.stepState[s].assignees.length && !data.stepState[s].completedAt);

  return (
    <>
      <PageHeader
        title={me.isAdmin ? t('Account onboarding') : t('My onboarding steps')}
        description={
          me.isAdmin
            ? t('Pick the features your company will use, assign the setup steps to your team and track progress here.')
            : t('These are the setup steps assigned to you. Steps unlock when the steps they depend on are completed.')
        }
        actions={
          me.isAdmin && (
            <>
              <Link to="/features">
                <Button variant="outline" icon="sparkles">
                  {t('Choose features')}
                </Button>
              </Link>
              <Link to="/team">
                <Button icon="users">{t('Assign steps')}</Button>
              </Link>
            </>
          )
        }
      />

      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-secondary">{me.isAdmin ? t('Overall progress') : t('Your progress')}</p>
            <p className="text-xs text-gs-medium">
              {me.isAdmin
                ? t('{{done}} of {{total}} steps completed', { done: p.done, total: p.total })
                : t('{{done}} of {{total}} assigned steps completed', { done: p.done, total: p.total })}
              {me.isAdmin && (
                <>
                  {' · '}
                  {t('{{n}} features selected', { n: data.selectedFeatureIds.length })}
                </>
              )}
            </p>
          </div>
          <span className="text-2xl font-semibold text-primary-variant">{p.pct}%</span>
        </div>
        <ProgressBar value={p.pct} className="mt-3" />
      </Card>

      {me.isAdmin && data.selectedFeatureIds.length === 0 && (
        <div className="mb-6">
          <Alert tone="info" title={t('Start by choosing features')}>
            {t('Steps 1–4 are always required. Pick features to add the optional setup steps they need.')}{' '}
            <Link to="/features" className="font-medium text-primary-link underline">
              {t('Choose features')}
            </Link>
          </Alert>
        </div>
      )}
      {me.isAdmin && unassigned.length > 0 && (
        <div className="mb-6">
          <Alert tone="warning" title={t('{{n}} steps have no assignee', { n: unassigned.length })}>
            {unassigned.map((s) => STEP_BY_ID[s].title).join(', ')}.{' '}
            <Link to="/team" className="font-medium underline">
              {t('Assign them')}
            </Link>
          </Alert>
        </div>
      )}

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon="users"
            title={t('No steps assigned to you yet')}
            description={t('Your admin will assign onboarding steps to you. Check back soon.')}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((id) => {
            const def = STEP_BY_ID[id];
            const status = stepStatus(data, id);
            const blocking = blockingSteps(data, id);
            const st = data.stepState[id];
            return (
              <Link key={id} to={`/steps/${id}`} className="group">
                <Card className="flex h-full flex-col gap-3 p-5 transition-shadow group-hover:border-primary-disabled group-hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <StepNumber number={def.number} status={status} />
                      <div>
                        <h3 className="font-semibold text-secondary">{t(def.title)}</h3>
                        {def.core && <span className="text-xs text-gs-component">{t('Always required')}</span>}
                      </div>
                    </div>
                    <StatusBadge status={status} />
                  </div>
                  <p className="text-sm text-gs-medium">{t(def.description)}</p>
                  {status === 'blocked' && (
                    <div className="rounded-md bg-gs-bg px-3 py-2 text-xs text-gs-medium">
                      <Icon name="lock" className="mr-1 inline h-3 w-3" />
                      {t('Waiting on')}{' '}
                      {blocking
                        .map((b) => {
                          const owners = data.stepState[b].assignees.map(nameOf);
                          return `${STEP_BY_ID[b].number}. ${STEP_BY_ID[b].title}${owners.length ? ` (${owners.join(', ')})` : ` (${t('unassigned')})`}`;
                        })
                        .join(' · ')}
                    </div>
                  )}
                  {status === 'completed' && st.completedBy && (
                    <p className="text-xs text-success-dark">
                      {t('Completed by {{name}}', { name: nameOf(st.completedBy) })} ·{' '}
                      {new Date(st.completedAt!).toLocaleString()}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <AvatarStack names={st.assignees.map(nameOf)} />
                    <span className="flex items-center gap-1 text-sm font-medium text-primary-link group-hover:underline">
                      {t('Open')} <Icon name="arrowRight" />
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
