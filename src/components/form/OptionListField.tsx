import { useState, type ReactNode } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Button, FormField, IconButton, Input, SortableList } from '@/components/ui';
import { useReadOnly } from './fields';

/**
 * Editable, reorderable list of string options bound to `name` (string[]).
 * Shared by profile questions, quiz questions and report questions.
 */
export function OptionListField({
  name,
  label = 'Options',
  max,
  min = 2,
  maxLength = 155,
  renderAside,
}: {
  name: string;
  label?: string;
  min?: number;
  max?: number;
  maxLength?: number;
  renderAside?: (index: number) => ReactNode;
}) {
  const { control } = useFormContext();
  const readOnly = useReadOnly();
  const [draft, setDraft] = useState('');
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const options: string[] = field.value ?? [];
        const items = options.map((o, i) => ({ id: `${i}:${o}`, o, i }));
        const err =
          fieldState.error?.message ??
          (Array.isArray(fieldState.error) ? 'Each option needs 2+ characters' : undefined);
        const add = () => {
          const v = draft.trim();
          if (v.length < 2 || options.includes(v) || (max && options.length >= max)) return;
          field.onChange([...options, v]);
          setDraft('');
        };
        return (
          <FormField
            label={label}
            required
            error={err}
            hint={`${min}${max ? `–${max}` : '+'} options, drag to reorder`}
          >
            {!readOnly && (
              <div className="flex gap-2">
                <Input
                  value={draft}
                  maxLength={maxLength}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      add();
                    }
                  }}
                  placeholder="Type an option and press Enter"
                />
                <Button
                  variant="outline"
                  icon="plus"
                  onClick={add}
                  disabled={draft.trim().length < 2 || (!!max && options.length >= max)}
                >
                  Add
                </Button>
              </div>
            )}
            {options.length > 0 && (
              <SortableList
                items={items}
                getId={(x) => x.id}
                disabled={readOnly}
                onReorder={(next) => field.onChange(next.map((x) => x.o))}
                renderItem={(x) => (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="flex-1">{x.o}</span>
                    {renderAside?.(x.i)}
                    {!readOnly && (
                      <IconButton
                        icon="x"
                        label="Remove option"
                        onClick={() => field.onChange(options.filter((_, j) => j !== x.i))}
                      />
                    )}
                  </div>
                )}
              />
            )}
          </FormField>
        );
      }}
    />
  );
}
