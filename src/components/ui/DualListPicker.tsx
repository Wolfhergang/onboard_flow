import { useState } from 'react';
import type { Option } from './inputs';

/** Two-list picker: available on the left, selected on the right. */
export function DualListPicker({
  options,
  value,
  onChange,
  disabled,
  invalid,
}: {
  options: Option[];
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [q, setQ] = useState('');
  const match = (o: Option) => o.label.toLowerCase().includes(q.toLowerCase());
  const available = options.filter((o) => !value.includes(String(o.value)) && match(o));
  const selected = options.filter((o) => value.includes(String(o.value)));

  const pane = (
    title: string,
    list: Option[],
    action: (v: string) => void,
    actionAll: () => void,
    allLabel: string,
    sign: string,
  ) => (
    <div className="flex min-h-48 flex-col rounded-md border border-gs-lightest">
      <div className="flex items-center justify-between border-b border-gs-lightest bg-gs-bg px-3 py-2 text-xs font-semibold text-gs-medium uppercase">
        <span>
          {title} ({list.length})
        </span>
        {!disabled && list.length > 0 && (
          <button type="button" className="text-primary-link normal-case hover:underline" onClick={actionAll}>
            {allLabel}
          </button>
        )}
      </div>
      <ul className="max-h-56 flex-1 overflow-auto py-1">
        {list.map((o) => (
          <li key={o.value}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => action(String(o.value))}
              className="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-primary-soft disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              {o.label}
              {!disabled && <span className="text-gs-component">{sign}</span>}
            </button>
          </li>
        ))}
        {!list.length && <li className="px-3 py-2 text-sm text-gs-component">Nothing here</li>}
      </ul>
    </div>
  );

  return (
    <div className={invalid ? 'rounded-md ring-1 ring-error' : undefined}>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search people…"
        disabled={disabled}
        className="mb-2 h-9 w-full rounded-md border border-gs-light px-3 text-sm focus:border-primary focus:outline-none"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {pane(
          'Available',
          available,
          (v) => onChange([...value, v]),
          () => onChange([...value, ...available.map((o) => String(o.value))]),
          'Add all',
          '+',
        )}
        {pane(
          'Selected',
          selected,
          (v) => onChange(value.filter((x) => x !== v)),
          () => onChange([]),
          'Remove all',
          '−',
        )}
      </div>
    </div>
  );
}
