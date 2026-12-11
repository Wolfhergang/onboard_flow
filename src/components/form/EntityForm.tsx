import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { FormProvider, useForm, type DefaultValues, type FieldValues, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui';
import { toast } from '@/store/toast';
import { ReadOnlyContext } from './fields';

export interface EntityFormProps<T> {
  initial: T;
  readOnly: boolean;
  onSubmit: (data: T) => void;
  onCancel: () => void;
  /** Called on any input; used to keep the edit lock alive. */
  onActivity?: () => void;
  submitLabel?: string;
}

/**
 * Generic form shell: zod validation, read-only mode, Save/Cancel footer.
 * `children` can be a render function to access the form methods (watch, setValue…).
 */
export function EntityForm<T extends FieldValues>({
  schema,
  initial,
  readOnly,
  onSubmit,
  onCancel,
  onActivity,
  submitLabel = 'Save',
  children,
  extraActions,
  hideFooterWhenReadOnly,
}: EntityFormProps<T> & {
  schema: z.ZodType<any, any>;
  children: ReactNode | ((form: UseFormReturn<T>) => ReactNode);
  extraActions?: ReactNode;
  hideFooterWhenReadOnly?: boolean;
}) {
  const form = useForm<T>({
    resolver: zodResolver(schema as any) as any,
    defaultValues: initial as DefaultValues<T>,
    mode: 'onTouched',
  });
  return (
    <ReadOnlyContext.Provider value={readOnly}>
      <FormProvider {...form}>
        <form
          noValidate
          onChange={onActivity}
          onClick={onActivity}
          onSubmit={(e) => {
            // Forms can nest through portals (sub-editors in modals); keep submit local.
            e.stopPropagation();
            void form.handleSubmit(
              (d) => onSubmit(d as T),
              (errors) => toast.error(`Please fix the highlighted fields (${Object.keys(errors).length}).`),
            )(e);
          }}
          className="flex flex-col gap-5"
        >
          {typeof children === 'function' ? children(form) : children}
          {!(readOnly && hideFooterWhenReadOnly) && (
            <div className="sticky bottom-[-1.25rem] -mx-6 -mb-5 flex justify-end gap-2 border-t border-gs-lightest bg-white px-6 py-4">
              {extraActions}
              <Button
                variant="outline"
                onClick={(e) => {
                  // Don't let Cancel count as form activity (it would re-take the edit lock).
                  e.stopPropagation();
                  onCancel();
                }}
              >
                {readOnly ? 'Close' : 'Cancel'}
              </Button>
              {!readOnly && (
                <Button type="submit" icon="check">
                  {submitLabel}
                </Button>
              )}
            </div>
          )}
        </form>
      </FormProvider>
    </ReadOnlyContext.Provider>
  );
}

export function FormGrid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  const c = cols === 1 ? 'sm:grid-cols-1' : cols === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2';
  return <div className={`grid grid-cols-1 gap-4 ${c}`}>{children}</div>;
}

export function FormSection({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h4 className="text-sm font-semibold tracking-wide text-secondary uppercase">{title}</h4>
        {description && <p className="mt-0.5 text-xs text-gs-medium">{description}</p>}
      </div>
      {children}
    </section>
  );
}
