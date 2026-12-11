import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';
import type { StepStatus } from '@/domain/types';

const STATUS: Record<StepStatus, { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'info' }> = {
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
    <span className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm font-semibold ${cls}`}>
      {number}
    </span>
  );
}
