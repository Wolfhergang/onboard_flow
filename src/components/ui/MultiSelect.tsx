import clsx from 'clsx';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { useFieldId } from './FormField';
import { filterOptions } from './filterOptions';
import { fieldBase, type Option } from './inputs';
import { useDropdownMenu } from './useDropdownMenu';

export function MultiSelect({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  disabled,
  invalid,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const fid = useFieldId();
  const searchRef = useRef<HTMLInputElement>(null);
  const { anchorRef, menuRef, menuStyle } = useDropdownMenu(
    open,
    () => setOpen(false),
    [query, options.length],
    searchRef,
  );

  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const selected = options.filter((o) => value.includes(String(o.value)));
  const filtered = filterOptions(options, query);

  return (
    <div ref={anchorRef} className="relative">
      <div
        id={fid}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((o) => !o);
          }
          if (e.key === 'Escape') setOpen(false);
        }}
        className={clsx(
          fieldBase,
          invalid ? 'border-error' : 'border-gs-light',
          'flex min-h-10 flex-wrap items-center gap-1.5 py-1.5 pr-8',
          disabled ? 'cursor-not-allowed bg-gs-bg' : 'cursor-pointer',
        )}
      >
        {selected.length === 0 && <span className="text-gs-component">{placeholder}</span>}
        {selected.map((o) => (
          <span
            key={o.value}
            className="inline-flex items-center gap-1 rounded bg-primary-soft px-2 py-0.5 text-xs text-gs-dark"
          >
            {o.label}
            {!disabled && (
              <button
                type="button"
                aria-label={`Remove ${o.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(String(o.value));
                }}
                className="text-gs-medium hover:text-error"
              >
                <Icon name="x" className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}
        <Icon name="chevronDown" className="absolute right-3 h-4 w-4 text-gs-component" />
      </div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="z-[55] rounded-md border border-gs-light bg-white shadow-lg"
          >
            {options.length > 6 && (
              <div className="border-b border-gs-lightest p-2">
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search…"
                  className="w-full rounded border border-gs-lightest px-2 py-1 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            )}
            <div className="flex items-center justify-between border-b border-gs-lightest px-3 py-1.5 text-xs">
              <button
                type="button"
                className="text-primary-link hover:underline"
                onClick={() => onChange(options.map((o) => String(o.value)))}
              >
                Select all
              </button>
              <button type="button" className="text-gs-medium hover:underline" onClick={() => onChange([])}>
                Clear
              </button>
            </div>
            <ul className="max-h-56 overflow-auto py-1" role="listbox" aria-multiselectable>
              {filtered.length === 0 && <li className="px-3 py-2 text-sm text-gs-component">No options</li>}
              {filtered.map((o) => {
                const v = String(o.value);
                return (
                  <li key={v}>
                    <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-primary-soft">
                      <input
                        type="checkbox"
                        className="accent-primary"
                        checked={value.includes(v)}
                        onChange={() => toggle(v)}
                      />
                      {o.label}
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
