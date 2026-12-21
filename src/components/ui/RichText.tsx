import clsx from 'clsx';
import { useEffect, useRef } from 'react';

const COMMANDS = [
  { cmd: 'bold', label: 'B', className: 'font-bold' },
  { cmd: 'italic', label: 'I', className: 'italic' },
  { cmd: 'underline', label: 'U', className: 'underline' },
  { cmd: 'insertUnorderedList', label: '• List', className: '' },
  { cmd: 'insertOrderedList', label: '1. List', className: '' },
];

/** Minimal rich-text editor (contentEditable + execCommand). Value is HTML. */
export function RichText({
  value,
  onChange,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value]);

  return (
    <div className={clsx('rounded-md border bg-white', invalid ? 'border-error' : 'border-gs-light')}>
      {!disabled && (
        <div className="flex gap-1 border-b border-gs-lightest px-2 py-1">
          {COMMANDS.map((c) => (
            <button
              key={c.cmd}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                document.execCommand(c.cmd);
                onChange(ref.current?.innerHTML ?? '');
              }}
              className={clsx(
                'rounded px-2 py-0.5 text-sm text-gs-medium hover:bg-primary-soft',
                c.className,
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <div
        ref={ref}
        contentEditable={!disabled}
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        className={clsx(
          'rich-text min-h-28 px-3 py-2 text-sm focus:outline-none',
          disabled && 'bg-gs-bg text-gs-medium',
        )}
      />
    </div>
  );
}

export const htmlToText = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
