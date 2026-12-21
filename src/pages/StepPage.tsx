import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { StatusBadge, StepNumber } from '@/components/StepBits';
import { Alert, Button, Card, ConfirmDialog, Icon, Tooltip } from '@/components/ui';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { blockingSteps, canCompleteStep, canEditStep, isSetupComplete, stepStatus } from '@/domain/logic/derive';
import { userName } from '@/domain/state';
import type { StepId } from '@/domain/types';
import { useDerivedSteps } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';
import { StepContext } from '@/steps/StepContext';
import { STEP_MODULES } from '@/steps/registry';

export function StepPage() {
  const { t } = useTranslation();
  const { stepId } = useParams<{ stepId: StepId }>();
  const data = useOnboarding();
  const derived = useDerivedSteps();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  if (!stepId || !(stepId in STEP_BY_ID) || !derived.includes(stepId)) return <Navigate to="/" replace />;
  // Once the setup is complete, steps can no longer be opened.
  if (isSetupComplete(data)) return <Navigate to="/" replace />;

  const def = STEP_BY_ID[stepId];
  const status = stepStatus(data, stepId);
  const st = data.stepState[stepId];
  const nameOf = (id: string) => userName(data.users.find((u) => u.id === id));
  const Module = STEP_MODULES[stepId];

  const blocking = blockingSteps(data, stepId);
  const editable = canEditStep(data, stepId);
  const check = canCompleteStep(data, stepId);

  return (
    <StepContext.Provider value={{ stepId, editable }}>
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-gs-medium hover:text-primary-variant">
        <Icon name="chevronLeft" /> {t('Overview')}
      </Link>

      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <StepNumber number={def.number} status={status} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-secondary">{t(def.title)}</h1>
                <StatusBadge status={status} />
              </div>
              <p className="mt-1 text-sm text-gs-medium">{t(def.description)}</p>
            </div>
          </div>
          {status !== 'completed' && status !== 'blocked' && (
            <Tooltip content={check.ok ? t('Mark this step complete. This is final.') : check.reason}>
              <Button icon="check" disabled={!check.ok} onClick={() => setConfirm(true)}>
                {t('Mark step complete')}
              </Button>
            </Tooltip>
          )}
        </div>
      </Card>

      {status === 'blocked' ? (
        <Card className="p-6">
          <Alert tone="info" icon="lock" title={t('This step is waiting on other steps')}>
            <ul className="mt-2 flex flex-col gap-1">
              {blocking.map((b) => (
                <li key={b}>
                  <strong>
                    {STEP_BY_ID[b].number}. {t(STEP_BY_ID[b].title)}
                  </strong>
                </li>
              ))}
            </ul>
          </Alert>
        </Card>
      ) : (
        <>
          {status === 'completed' && (
            <div className="mb-6">
              <Alert tone="success" title={t('Step completed')}>
                {t('Completed by {{name}} on {{date}}. Completed steps are final; further changes happen in the OneTeam360 platform.', {
                  name: nameOf(st.completedBy!),
                  date: new Date(st.completedAt!).toLocaleString(),
                })}
              </Alert>
            </div>
          )}
          <Module />
        </>
      )}

      <ConfirmDialog
        open={confirm}
        title={t('Complete "{{title}}"?', { title: def.title })}
        message={t('Completing a step is final: its data is sent and it cannot be reopened here. Steps that depend on it will unlock.')}
        confirmLabel={t('Complete step')}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          const res = data.completeStep(stepId);
          setConfirm(false);
          if (!res.ok) {
            toast.error(res.error);
            return;
          }
          toast.success(t('Step completed'));
          navigate('/');
          void res.sync.then((r) => {
            if (!r.ok) toast.error(t('Step completed, but the data could not be sent: {{error}}', { error: r.error }));
            else if (!r.sent) toast.info(t('Upsert endpoint not configured yet. Payload logged to the console.'));
          });
        }}
      />
    </StepContext.Provider>
  );
}
