import clsx from 'clsx';
import { createContext, useContext, useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/** id of the control inside the nearest FormField (so <label htmlFor> works). */
const FieldIdContext = createContext<string | undefined>(undefined);
export const useFieldId = () => useContext(FieldIdContext);

/** Label + control + error/hint. String labels, hints and errors go through i18n. */
export function FormField({
  label,
  required,
  error,
  hint,
  children,
  className,
}: {
  label?: ReactNode;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  const id = useId();
  const tr = (n: ReactNode) => (typeof n === 'string' ? t(n) : n);
  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-gs-dark">
          {tr(label)}
          {required && <span className="ml-0.5 text-error">*</span>}
        </label>
      )}
      <FieldIdContext.Provider value={id}>{children}</FieldIdContext.Provider>
      {error ? (
        <span className="text-xs text-error" role="alert">
          {t(error)}
        </span>
      ) : (
        hint && <span className="text-xs text-gs-medium">{tr(hint)}</span>
      )}
    </div>
  );
}
