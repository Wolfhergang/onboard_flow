import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { requestPlatformConfiguration } from '@/api/configurePlatform';
import { PageHeader } from '@/components/layout/TopNav';
import { SetupStepsCard, StatusBadge, StepCheck } from '@/components/StepBits';
import { Alert, Button, Card, Icon, ProgressBar } from '@/components/ui';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { blockingSteps, isSetupComplete, progress, stepStatus } from '@/domain/logic/derive';
import type { StepId } from '@/domain/types';
import { useDerivedSteps } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';

export function OverviewPage() {
  const { t } = useTranslation();
  const data = useOnboarding();
  const derived = useDerivedSteps();
  // Incomplete steps first, completed below a divider; each group keeps catalog order.
  const isDone = (id: StepId) => stepStatus(data, id) === 'completed';
  const stepGroups = [derived.filter((id) => !isDone(id)), derived.filter(isDone)].filter((g) => g.length);
  const p = progress(data);
  const allDone = isSetupComplete(data);
  const [configuring, setConfiguring] = useState(false);

  const configurePlatform = async () => {
    setConfiguring(true);
    const res = await requestPlatformConfiguration();
    if (res.ok && res.sent) {
      window.location.assign(res.redirectUrl);
      return; // keep the button disabled while the browser leaves
    }
    setConfiguring(false);
    if (!res.ok) toast.error(res.error);
    else toast.info(t('Configure endpoint not configured yet. Request logged to the console.'));
  };

  return (
    <>
      <PageHeader
        title={t('Account onboarding')}
        description={t(
          'Pick the features your company will use, complete the setup steps and track progress here.',
        )}
        actions={
          <Link to="/features">
            <Button variant="outline" icon="sparkles">
              {t('Choose features')}
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <Card className="mb-6 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-secondary">{t('Overall progress')}</p>
                <p className="text-xs text-gs-medium">
                  {t('{{done}} of {{total}} steps completed', { done: p.done, total: p.total })}
                  {' · '}
                  {t('{{n}} features selected', { n: data.selectedFeatureIds.length })}
                </p>
              </div>
              <span className="text-2xl font-semibold text-primary-variant">{p.pct}%</span>
            </div>
            <ProgressBar value={p.pct} className="mt-3" />
            {allDone && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gs-light pt-4">
                <p className="text-sm text-gs-medium">
                  {t(
                    'All steps are completed. Configure the platform to finish onboarding and continue in OneTeam360.',
                  )}
                </p>
                <Button
                  icon="sparkles"
                  disabled={configuring}
                  onClick={() => void configurePlatform()}
                  // Pulses until clicked; respects the OS "reduce motion" setting.
                  className={configuring ? undefined : 'motion-safe:animate-cta-pulse hover:animate-none'}
                >
                  {configuring ? t('Configuring…') : t('Configure Platform')}
                </Button>
              </div>
            )}
          </Card>

          {data.selectedFeatureIds.length === 0 && (
            <div className="mb-6">
              <Alert tone="info" title={t('Start by choosing features')}>
                {t('Steps 1–4 are always required. Pick features to add the optional setup steps they need.')}{' '}
                <Link to="/features" className="font-medium text-primary-link underline">
                  {t('Choose features')}
                </Link>
              </Alert>
            </div>
          )}

          {stepGroups.map((group, gi) => (
            <Fragment key={gi}>
              {gi > 0 && <hr className="my-6 border-gs-lightest" />}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.map((id) => {
                  const def = STEP_BY_ID[id];
                  const status = stepStatus(data, id);
                  const blocking = blockingSteps(data, id);
                  const st = data.stepState[id];
                  // Setup complete: frozen, greyed-out cards showing only the title; no way into the step.
                  if (allDone)
                    return (
                      <Card
                        key={id}
                        className="flex items-center gap-3 bg-gs-bg! p-4 shadow-none!"
                        aria-disabled
                      >
                        {/* Only the card is greyed out: the green check stays. */}
                        <StepCheck status={status} />
                        <h3 className="font-semibold text-gs-component">{t(def.title)}</h3>
                      </Card>
                    );
                  // Completed step: collapsed to one row (check, title, completion date); final, so not clickable.
                  if (status === 'completed')
                    return (
                      <Card key={id} className="flex items-center gap-3 self-start p-4" aria-disabled>
                        <StepCheck status={status} />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-secondary">{t(def.title)}</h3>
                          {st.completedAt && (
                            <p className="truncate text-xs text-success-dark">
                              Completed: {new Date(st.completedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </Card>
                    );
                  return (
                    <Link key={id} to={`/steps/${id}`} className="group">
                      <Card className="flex h-full flex-col gap-3 p-5 transition-shadow group-hover:border-primary-disabled group-hover:shadow-md">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <StepCheck status={status} />
                            <div>
                              <h3 className="font-semibold text-secondary">{t(def.title)}</h3>
                              {def.core && (
                                <span className="text-xs text-gs-component">{t('Always required')}</span>
                              )}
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
                              .map((b) => `${STEP_BY_ID[b].number}. ${STEP_BY_ID[b].title}`)
                              .join(' · ')}
                          </div>
                        )}
                        <div className="mt-auto flex items-center justify-end pt-2">
                          <span className="flex items-center gap-1 text-sm font-medium text-primary-link group-hover:underline">
                            {t('Open')} <Icon name="arrowRight" />
                          </span>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </Fragment>
          ))}
        </div>

        <aside>
          <SetupStepsCard steps={derived} />
        </aside>
      </div>
    </>
  );
}
