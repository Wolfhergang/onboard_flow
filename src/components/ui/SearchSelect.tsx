import clsx from 'clsx';
import { useId, useRef, useState, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from './Icon';
import { useFieldId } from './FormField';
import { filterOptions } from './filterOptions';
import { fieldBase, type Option } from './inputs';
import { useDropdownMenu } from './useDropdownMenu';

/** Options rendered at once; the rest are reached by typing. Keeps very long lists (cities) fast. */
const MAX_RENDERED = 200;

/**
 * Single-value select with a search box in its dropdown, built like MultiSelect: the menu is
 * portaled so it isn't clipped, the query filters options by label.
 *
 * Keyboard: Enter / Space / ↓ or typing opens it (typed characters start the search), ↑ ↓ move,
 * Enter picks, Esc closes. `value` is '' when nothing is selected.
 */
export function SearchSelect({
  value,
  onChange,
  onBlur,
  options,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  disabled,
  invalid,
  loading,
  name,
  ref,
}: {
  value: string | number | '';
  onChange: (v: string | number) => void;
  onBlur?: () => void;
  options: Option[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Shows "Loading…" in place of the placeholder and keeps the field closed. */
  loading?: boolean;
  name?: string;
  ref?: Ref<HTMLButtonElement>;
}) {
  const { t } = useTranslation();
  const fid = useFieldId();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const close = (refocus = false) => {
    setOpen(false);
    setQuery('');
    if (refocus) triggerRef.current?.focus();
  };
  const { anchorRef, menuRef, menuStyle } = useDropdownMenu(
    open,
    () => close(),
    [query, options.length],
    searchRef,
  );

  const filtered = filterOptions(options, query);
  const shown = filtered.slice(0, MAX_RENDERED);
  const selected = options.find((o) => String(o.value) === String(value));
  const inactive = disabled || loading;

  const openWith = (initialQuery = '') => {
    if (inactive) return;
    setQuery(initialQuery);
    const idx = initialQuery ? 0 : options.findIndex((o) => String(o.value) === String(value));
    setActive(Math.max(idx, 0));
    setOpen(true);
  };

  const pick = (o: Option) => {
    if (String(o.value) !== String(value)) onChange(o.value);
    close(true);
  };

  const moveActive = (next: number) => {
    const i = Math.min(Math.max(next, 0), shown.length - 1);
    setActive(i);
    listRef.current?.children[i]?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <div ref={anchorRef} className="relative">
      <button
        type="button"
        id={fid}
        name={name}
        ref={(el) => {
          triggerRef.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-invalid={invalid}
        disabled={inactive}
        onBlur={() => !open && onBlur?.()}
        onClick={() => (open ? close() : openWith())}
        onKeyDown={(e) => {
          if (['Enter', ' ', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            openWith();
          } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            // Typing on the closed field starts a search with that character.
            e.preventDefault();
            openWith(e.key);
          }
        }}
        className={clsx(
          fieldBase,
          invalid ? 'border-error' : 'border-gs-light',
          'flex h-10 items-center pr-8 text-left',
          !inactive && 'cursor-pointer',
        )}
      >
        <span className={clsx('truncate', !selected && 'text-gs-component')}>
          {loading ? t('Loading…') : (selected?.label ?? t(placeholder))}
        </span>
        <Icon
          name="chevronDown"
          className={clsx(
            'pointer-events-none absolute right-3 h-4 w-4 text-gs-component transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="z-[55] rounded-md border border-gs-light bg-white shadow-lg"
          >
            <div className="border-b border-gs-lightest p-2">
              <input
                ref={searchRef}
                value={query}
                // a character typed on the closed field is already in the query: keep typing after it
                onFocus={(e) => e.currentTarget.setSelectionRange(query.length, query.length)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                  listRef.current?.scrollTo({ top: 0 });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    moveActive(active + (e.key === 'ArrowDown' ? 1 : -1));
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (shown[active]) pick(shown[active]);
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation(); // don't close an enclosing modal
                    close(true);
                  } else if (e.key === 'Tab') {
                    close();
                    onBlur?.();
                  }
                }}
                placeholder={t(searchPlaceholder)}
                aria-label={t(searchPlaceholder)}
                aria-controls={listId}
                aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
                className="w-full rounded border border-gs-lightest px-2 py-1 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <ul ref={listRef} id={listId} role="listbox" className="max-h-56 overflow-auto py-1">
              {shown.length === 0 && (
                <li className="px-3 py-2 text-sm text-gs-component">{t('No matches')}</li>
              )}
              {shown.map((o, i) => {
                const isSelected = String(o.value) === String(value);
                return (
                  <li
                    key={o.value}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActive(i)}
                    // mousedown, so the search input keeps focus until the pick is made
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pick(o);
                    }}
                    className={clsx(
                      'flex cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-sm',
                      i === active && 'bg-primary-soft',
                      isSelected && 'font-medium text-primary-variant',
                    )}
                  >
                    <span className="truncate">{o.label}</span>
                    {isSelected && <Icon name="check" className="h-4 w-4 shrink-0" />}
                  </li>
                );
              })}
              {filtered.length > shown.length && (
                <li className="px-3 py-2 text-xs text-gs-medium">
                  {t('{{n}} more. Keep typing to narrow the list.', { n: filtered.length - shown.length })}
                </li>
              )}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
