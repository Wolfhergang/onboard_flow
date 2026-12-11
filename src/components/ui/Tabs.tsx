import clsx from 'clsx';
import { useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { value: T; label: ReactNode; badge?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-gs-lightest" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={clsx(
            '-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
            value === t.value
              ? 'border-primary text-primary-variant'
              : 'border-transparent text-gs-medium hover:text-secondary',
          )}
        >
          {t.label}
          {t.badge}
        </button>
      ))}
    </div>
  );
}

export function Accordion({
  title,
  aside,
  children,
  defaultOpen = false,
}: {
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-md border border-gs-lightest bg-white">
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex flex-1 items-center gap-2 text-left text-sm font-medium text-secondary"
        >
          <Icon name={open ? 'chevronDown' : 'chevronRight'} className="h-4 w-4 text-gs-component" />
          {title}
        </button>
        {aside}
      </div>
      {open && <div className="border-t border-gs-lightest px-4 py-3">{children}</div>}
    </div>
  );
}
