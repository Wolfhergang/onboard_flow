import clsx from 'clsx';
import { useToasts } from '@/store/toast';
import { Icon } from './Icon';

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-80 flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={clsx(
            'pointer-events-auto flex items-start gap-2 rounded-md border bg-white px-4 py-3 text-sm shadow-lg',
            t.kind === 'success' && 'border-success-light',
            t.kind === 'error' && 'border-error-light',
            t.kind === 'info' && 'border-info-light',
          )}
        >
          <Icon
            name={t.kind === 'success' ? 'check' : t.kind === 'error' ? 'warning' : 'info'}
            className={clsx(
              'mt-0.5 h-4 w-4 shrink-0',
              t.kind === 'success' && 'text-success',
              t.kind === 'error' && 'text-error',
              t.kind === 'info' && 'text-info',
            )}
          />
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="text-gs-component hover:text-gs-dark"
            aria-label="Dismiss"
          >
            <Icon name="x" />
          </button>
        </div>
      ))}
    </div>
  );
}
