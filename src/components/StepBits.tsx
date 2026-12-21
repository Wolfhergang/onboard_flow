import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { Badge, Card, CardHeader, Icon } from '@/components/ui';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { stepStatus, suggestedOrder } from '@/domain/logic/derive';
import type { StepId, StepStatus } from '@/domain/types';
import { useOnboarding } from '@/store/onboarding';

const STATUS: Record<
  StepStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'info' }
> = {
  blocked: { label: 'Blocked', tone: 'neutral' },
  available: { label: 'Not started', tone: 'info' },
  in_progress: { label: 'In progress', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
};

export function StatusBadge({ status }: { status: StepStatus }) {
  const { t } = useTranslation();
  const s = STATUS[status];
  return (
    <Badge tone={s.tone} icon={status === 'blocked' ? 'lock' : status === 'completed' ? 'check' : undefined}>
      {t(s.label)}
    </Badge>
  );
}

export function StepNumber({ number, status }: { number: string; status?: StepStatus }) {
  const cls =
    status === 'completed'
      ? 'bg-success text-white'
      : status === 'blocked'
        ? 'bg-gs-lightest text-gs-component'
        : 'bg-primary-light text-primary-variant';
  return (
    <span
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm font-semibold ${cls}`}
    >
      {number}
    </span>
  );
}

/** Check mark in place of a step number: green when completed, a faint outline otherwise. */
export function StepCheck({ status }: { status: StepStatus }) {
  const { t } = useTranslation();
  const done = status === 'completed';
  return (
    <span
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
        done ? 'bg-success text-white' : 'border-2 border-gs-lightest text-gs-lightest'
      }`}
      role="img"
      aria-label={done ? t('Completed') : t('Not completed')}
    >
      <Icon name="check" className="h-4 w-4" strokeWidth={done ? 2.5 : 2} />
    </span>
  );
}

/** Sticky sidebar card listing the setup steps the selected features need, in suggested order. */
export function SetupStepsCard({
  steps,
  className = 'sticky top-24',
}: {
  steps: StepId[];
  className?: string;
}) {
  const { t } = useTranslation();
  const data = useOnboarding();
  return (
    <Card className={className}>
      <CardHeader title={t('Setup steps required')} />
      <ul className="flex flex-col gap-2 p-4">
        {suggestedOrder(steps).map((s, i) => {
          // Completed: green check in place of the number, title struck through.
          const done = stepStatus(data, s) === 'completed';
          return (
            <li key={s} className="flex items-center gap-3 text-sm">
              {done ? <StepCheck status="completed" /> : <StepNumber number={String(i + 1)} />}
              <span className={clsx('flex-1', done ? 'text-gs-component line-through' : 'text-secondary')}>
                {t(STEP_BY_ID[s].title)}
              </span>
              {STEP_BY_ID[s].core && <Badge>{t('Core')}</Badge>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
