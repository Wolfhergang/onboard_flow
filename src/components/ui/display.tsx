import clsx from 'clsx';
import type { ComponentProps, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export function Card({ className, ...rest }: ComponentProps<'div'>) {
  return (
    <div className={clsx('rounded-lg border border-gs-lightest bg-white shadow-sm', className)} {...rest} />
  );
}

export function CardHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gs-lightest px-5 py-4">
      <div>
        <h3 className="font-semibold text-secondary">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-gs-medium">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

type Tone = 'neutral' | 'primary' | 'success' | 'info' | 'warning' | 'error';
const TONES: Record<Tone, string> = {
  neutral: 'bg-gs-lightest text-gs-medium',
  primary: 'bg-primary-light text-primary-variant',
  success: 'bg-success-light text-success-dark',
  info: 'bg-info-light text-info-dark',
  warning: 'bg-warning-light text-warning-dark',
  error: 'bg-error-light text-error-dark',
};

export function Badge({
  tone = 'neutral',
  icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: IconName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} className="h-3 w-3" />}
      {children}
    </span>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div
      className={clsx('h-2 w-full overflow-hidden rounded-full bg-gs-lightest', className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-primary transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

const AVATAR_COLORS = ['#ff9b44', '#34444c', '#3f90ca', '#59914f', '#92358a', '#3ba98d', '#8d4e42'];

export function Avatar({ name, size = 'md', title }: { name: string; size?: 'sm' | 'md'; title?: string }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const color = AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
  return (
    <span
      title={title ?? name}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white',
        size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs',
      )}
      style={{ backgroundColor: color }}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  if (!names.length) return <span className="text-xs text-gs-component">Unassigned</span>;
  return (
    <span className="flex -space-x-1.5">
      {names.slice(0, max).map((n, i) => (
        <Avatar key={i} name={n} size="sm" />
      ))}
      {names.length > max && (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gs-lightest text-[10px] font-semibold text-gs-medium ring-2 ring-white">
          +{names.length - max}
        </span>
      )}
    </span>
  );
}

export function EmptyState({
  icon = 'sparkles',
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <span className="rounded-full bg-primary-soft p-3 text-primary-variant">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <p className="font-medium text-secondary">{title}</p>
      {description && <p className="max-w-md text-sm text-gs-medium">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden w-max max-w-xs -translate-x-1/2 rounded bg-secondary px-2 py-1 text-xs text-white shadow group-hover:block">
        {content}
      </span>
    </span>
  );
}

export function Alert({
  tone = 'info',
  title,
  children,
  icon,
}: {
  tone?: Exclude<Tone, 'neutral' | 'primary'>;
  title?: ReactNode;
  children?: ReactNode;
  icon?: IconName;
}) {
  const map = {
    info: 'border-info-light bg-info-light/40 text-info-dark',
    success: 'border-success-light bg-success-light/40 text-success-dark',
    warning: 'border-warning-light bg-warning-light/50 text-warning-dark',
    error: 'border-error-light bg-error-light/30 text-error-dark',
  } as const;
  const defaultIcon: IconName = tone === 'success' ? 'check' : tone === 'info' ? 'info' : 'warning';
  return (
    <div
      className={clsx('flex gap-3 rounded-md border px-4 py-3 text-sm', map[tone])}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon name={icon ?? defaultIcon} className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={clsx(title && 'mt-0.5')}>{children}</div>}
      </div>
    </div>
  );
}

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  className?: string;
}

export function Table<T>({
  columns,
  rows,
  rowKey,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (r: T) => string;
  empty?: ReactNode;
}) {
  if (!rows.length && empty) return <>{empty}</>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gs-lightest bg-gs-bg text-xs tracking-wide text-gs-medium uppercase">
            {columns.map((c) => (
              <th key={c.key} className={clsx('px-4 py-2.5 font-semibold', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)} className="border-b border-gs-lightest last:border-0 hover:bg-gs-bg/60">
              {columns.map((c) => (
                <td key={c.key} className={clsx('px-4 py-3 align-middle', c.className)}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
