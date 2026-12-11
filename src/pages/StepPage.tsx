import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router-dom';
import { StatusBadge, StepNumber } from '@/components/StepBits';
import { Alert, AvatarStack, Button, Card, ConfirmDialog, Icon, Tooltip } from '@/components/ui';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { activeLocksForStep } from '@/domain/logic/locks';
import { blockingSteps, canCompleteStep, canEditStep, canViewStep, stepStatus } from '@/domain/logic/derive';
import { userName } from '@/domain/state';
import type { StepId } from '@/domain/types';
import { useCurrentUser, useDerivedSteps, useNow } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';
import { StepContext } from '@/steps/StepContext';
import { STEP_MODULES } from '@/steps/registry';

export function StepPage() {
  const { t } = useTranslation();
  const { stepId } = useParams<{ stepId: StepId }>();
  const data = useOnboarding();
  const me = useCurrentUser();
  const derived = useDerivedSteps();
  const now = useNow(10000);
  const [confirm, setConfirm] = useState(false);

  if (!stepId || !(stepId in STEP_BY_ID) || !derived.includes(stepId)) return <Navigate to="/" replace />;

  const def = STEP_BY_ID[stepId];
  const status = stepStatus(data, stepId);
  const st = data.stepState[stepId];
  const nameOf = (id: string) => userName(data.users.find((u) => u.id === id));
  const Module = STEP_MODULES[stepId];

  if (!canViewStep(data, me, stepId))
    return (
      <Card className="p-8">
        <Alert tone="warning" title={t('This step is not assigned to you')}>
          {t('Ask your admin to assign it to you.')}{' '}
          <Link to="/" className="underline">
            {t('Back to overview')}
          </Link>
        </Alert>
      </Card>
    );

  const blocking = blockingSteps(data, stepId);
  const editable = canEditStep(data, me, stepId);
  const check = canCompleteStep(data, me, stepId, now);
  const locks = activeLocksForStep(data.locks, stepId, now);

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
              <div className="mt-3 flex items-center gap-2 text-xs text-gs-medium">
                <span>{t('Assignees')}:</span>
                <AvatarStack names={st.assignees.map(nameOf)} max={6} />
                {st.assignees.length > 0 && <span>{st.assignees.map(nameOf).join(', ')}</span>}
              </div>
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
        {locks.length > 0 && status !== 'completed' && (
          <div className="mt-4">
            <Alert tone="warning" icon="lock">
              {t('Being edited:')} {locks.map(([k, l]) => `${k.split(':')[0]} (${nameOf(l.userId)})`).join(', ')}.{' '}
              {t('The step can be completed once everyone has saved or closed their forms.')}
            </Alert>
          </div>
        )}
      </Card>

      {status === 'blocked' ? (
        <Card className="p-6">
          <Alert tone="info" icon="lock" title={t('This step is waiting on other steps')}>
            <ul className="mt-2 flex flex-col gap-1">
              {blocking.map((b) => (
                <li key={b}>
                  <strong>
                    {STEP_BY_ID[b].number}. {t(STEP_BY_ID[b].title)}
                  </strong>{' '}
                  — {data.stepState[b].assignees.length ? data.stepState[b].assignees.map(nameOf).join(', ') : t('unassigned')}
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
          if (res.ok) toast.success(t('Step completed. Payload logged to the console.'));
          else toast.error(res.error);
        }}
      />
    </StepContext.Provider>
  );
}
