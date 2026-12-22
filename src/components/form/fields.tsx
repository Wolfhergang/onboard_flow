import { createContext, useContext, type ReactNode } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  ColorInput,
  DateInput,
  FormField,
  Input,
  MultiSelect,
  RadioGroup,
  RichText,
  SearchSelect,
  Select,
  Switch,
  Textarea,
  TimeInput,
  Checkbox,
  DualListPicker,
  type Option,
} from '@/components/ui';

/** Set by <EntityForm>; every field reads it so read-only mode disables controlled widgets too. */
export const ReadOnlyContext = createContext(false);
export const useReadOnly = () => useContext(ReadOnlyContext);

interface Base {
  name: string;
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
  disabled?: boolean;
}

function useField(_name: string) {
  const { control } = useFormContext();
  const readOnly = useReadOnly();
  return { control, readOnly };
}

export function TextField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  type = 'text',
  placeholder,
  maxLength,
}: Base & { type?: string; placeholder?: string; maxLength?: number }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <Input
            {...field}
            value={field.value ?? ''}
            type={type}
            placeholder={placeholder}
            maxLength={maxLength}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function NumberField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  min,
  max,
}: Base & { min?: number; max?: number }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <Input
            type="number"
            min={min}
            max={max}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value ?? ''}
            onChange={(e) => field.onChange(e.target.value === '' ? '' : e.target.valueAsNumber)}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function TextAreaField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  rows,
  maxLength,
}: Base & { rows?: number; maxLength?: number }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <Textarea
            {...field}
            value={field.value ?? ''}
            rows={rows}
            maxLength={maxLength}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

/** Native select. `numeric` converts the value to a number ('' stays ''). */
export function SelectField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  options,
  placeholder = 'Select…',
  numeric,
  onValueChange,
}: Base & {
  options: Option[];
  placeholder?: string;
  numeric?: boolean;
  onValueChange?: (v: unknown) => void;
}) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <Select
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value ?? ''}
            onChange={(e) => {
              const v = numeric && e.target.value !== '' ? Number(e.target.value) : e.target.value;
              field.onChange(v);
              onValueChange?.(v);
            }}
            options={options}
            placeholder={placeholder}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

/** Select with a search box in its dropdown, for long lists. Stores the option's value as is. */
export function SearchSelectField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  options,
  placeholder,
  loading,
  onValueChange,
}: Base & {
  options: Option[];
  placeholder?: string;
  loading?: boolean;
  onValueChange?: (v: unknown) => void;
}) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <SearchSelect
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value ?? ''}
            onChange={(v) => {
              field.onChange(v);
              onValueChange?.(v);
            }}
            options={options}
            placeholder={placeholder}
            loading={loading}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function MultiSelectField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  options,
  placeholder,
}: Base & { options: Option[]; placeholder?: string }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <MultiSelect
            value={field.value ?? []}
            onChange={field.onChange}
            options={options}
            placeholder={placeholder}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function DualListField({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  options,
}: Base & { options: Option[] }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <DualListPicker
            value={field.value ?? []}
            onChange={field.onChange}
            options={options}
            disabled={readOnly || disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function SwitchField({
  name,
  label,
  description,
  disabled,
  className,
}: Base & { description?: ReactNode }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className={className}>
          <Switch
            checked={!!field.value}
            onChange={field.onChange}
            label={label}
            description={description}
            disabled={readOnly || disabled}
          />
        </div>
      )}
    />
  );
}

export function CheckboxField({ name, label, disabled, className }: Base) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Checkbox
          className={className}
          label={label}
          checked={!!field.value}
          onChange={(e) => field.onChange(e.target.checked)}
          disabled={readOnly || disabled}
        />
      )}
    />
  );
}

export function RadioField<T extends string | number>({
  name,
  label,
  required,
  hint,
  className,
  disabled,
  options,
}: Base & { options: { value: T; label: ReactNode }[] }) {
  const { control, readOnly } = useField(name);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <RadioGroup
            value={field.value}
            onChange={field.onChange}
            options={options}
            disabled={readOnly || disabled}
          />
        </FormField>
      )}
    />
  );
}

export function DateField(p: Base) {
  const { control, readOnly } = useField(p.name);
  return (
    <Controller
      name={p.name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={p.label}
          required={p.required}
          error={fieldState.error?.message}
          hint={p.hint}
          className={p.className}
        >
          <DateInput
            {...field}
            value={field.value ?? ''}
            disabled={readOnly || p.disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function TimeField(p: Base) {
  const { control, readOnly } = useField(p.name);
  return (
    <Controller
      name={p.name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={p.label}
          required={p.required}
          error={fieldState.error?.message}
          hint={p.hint}
          className={p.className}
        >
          <TimeInput
            {...field}
            value={field.value ?? ''}
            disabled={readOnly || p.disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}

export function ColorField(p: Base) {
  const { control, readOnly } = useField(p.name);
  return (
    <Controller
      name={p.name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={p.label}
          required={p.required}
          error={fieldState.error?.message}
          hint={p.hint}
          className={p.className}
        >
          <ColorInput value={field.value} onChange={field.onChange} disabled={readOnly || p.disabled} />
        </FormField>
      )}
    />
  );
}

export function RichTextField(p: Base) {
  const { control, readOnly } = useField(p.name);
  return (
    <Controller
      name={p.name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={p.label}
          required={p.required}
          error={fieldState.error?.message}
          hint={p.hint}
          className={p.className}
        >
          <RichText
            value={field.value ?? ''}
            onChange={field.onChange}
            disabled={readOnly || p.disabled}
            invalid={!!fieldState.error}
          />
        </FormField>
      )}
    />
  );
}
