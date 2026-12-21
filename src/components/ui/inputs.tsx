import clsx from 'clsx';
import { useId, type ComponentProps, type ReactNode } from 'react';
import type { FileMeta } from '@/domain/types';
import { useFieldId } from './FormField';
import { Icon } from './Icon';

export const fieldBase =
  'block w-full rounded-md border bg-white px-3 text-sm text-gs-dark placeholder:text-gs-component ' +
  'focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none ' +
  'disabled:bg-gs-bg disabled:text-gs-medium disabled:cursor-not-allowed';

const border = (invalid?: boolean) => (invalid ? 'border-error' : 'border-gs-light');

type Invalid = { invalid?: boolean };

export function Input({ invalid, className, ...rest }: ComponentProps<'input'> & Invalid) {
  const fid = useFieldId();
  return (
    <input
      id={fid}
      className={clsx(fieldBase, border(invalid), 'h-10', className)}
      aria-invalid={invalid}
      {...rest}
    />
  );
}

export function Textarea({ invalid, className, rows = 3, ...rest }: ComponentProps<'textarea'> & Invalid) {
  const fid = useFieldId();
  return (
    <textarea
      id={fid}
      rows={rows}
      className={clsx(fieldBase, border(invalid), 'py-2', className)}
      aria-invalid={invalid}
      {...rest}
    />
  );
}

export interface Option {
  value: string | number;
  label: string;
}

export function Select({
  invalid,
  className,
  options,
  placeholder,
  ...rest
}: ComponentProps<'select'> & Invalid & { options: Option[]; placeholder?: string }) {
  const fid = useFieldId();
  return (
    <select
      id={fid}
      className={clsx(fieldBase, border(invalid), 'h-10 pr-8', className)}
      aria-invalid={invalid}
      {...rest}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Checkbox({ label, className, ...rest }: ComponentProps<'input'> & { label?: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={rest.id ?? id} className={clsx('inline-flex items-center gap-2 text-sm', className)}>
      <input
        id={rest.id ?? id}
        type="checkbox"
        className="h-4 w-4 rounded border-gs-light accent-primary disabled:cursor-not-allowed"
        {...rest}
      />
      {label}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  description?: ReactNode;
}) {
  return (
    <label
      className={clsx(
        'flex items-start gap-3 text-sm',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-gs-light',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-4.5' : 'translate-x-0.5',
          )}
        />
      </button>
      {(label || description) && (
        <span>
          {label && <span className="font-medium">{label}</span>}
          {description && <span className="block text-xs text-gs-medium">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function RadioGroup<T extends string | number>({
  value,
  onChange,
  options,
  disabled,
  name,
  inline = true,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  disabled?: boolean;
  name?: string;
  inline?: boolean;
}) {
  const auto = useId();
  return (
    <div className={clsx('flex gap-x-5 gap-y-2', inline ? 'flex-wrap' : 'flex-col')} role="radiogroup">
      {options.map((o) => (
        <label key={String(o.value)} className="inline-flex items-center gap-2 text-sm">
          <input
            type="radio"
            name={name ?? auto}
            className="h-4 w-4 accent-primary"
            checked={value === o.value}
            disabled={disabled}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export const DateInput = (p: ComponentProps<'input'> & Invalid) => <Input type="date" {...p} />;
export const TimeInput = (p: ComponentProps<'input'> & Invalid) => <Input type="time" {...p} />;

export function ColorInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-14 cursor-pointer rounded-md border border-gs-light bg-white p-1 disabled:cursor-not-allowed"
      />
      <span className="font-mono text-sm text-gs-medium">{value}</span>
    </div>
  );
}

/**
 * Prototype file input: keeps only metadata (name/type/size); the preview uses an object URL
 * that lives for the session only.
 */
export function FileInput({
  value,
  onChange,
  accept,
  maxSizeMb,
  disabled,
  onError,
}: {
  value: FileMeta | null;
  onChange: (v: FileMeta | null) => void;
  accept?: string;
  maxSizeMb?: number;
  disabled?: boolean;
  onError?: (msg: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor={id}
        className={clsx(
          'inline-flex h-10 items-center gap-2 rounded-md border border-dashed border-gs-light bg-white px-3 text-sm',
          disabled ? 'cursor-not-allowed text-gs-component' : 'cursor-pointer hover:border-primary',
        )}
      >
        <Icon name="upload" />
        {value ? 'Replace file' : 'Browse…'}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          if (maxSizeMb && f.size > maxSizeMb * 1024 * 1024) {
            onError?.(`File is larger than ${maxSizeMb} MB.`);
            return;
          }
          onChange({ name: f.name, type: f.type, size: f.size });
        }}
      />
      {value && (
        <span className="flex min-w-0 items-center gap-2 text-sm text-gs-medium">
          <span className="truncate">{value.name}</span>
          <span className="text-xs">({formatBytes(value.size)})</span>
          {!disabled && (
            <button
              type="button"
              className="text-gs-component hover:text-error"
              onClick={() => onChange(null)}
              aria-label="Remove file"
            >
              <Icon name="x" />
            </button>
          )}
        </span>
      )}
    </div>
  );
}

export const formatBytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`;
