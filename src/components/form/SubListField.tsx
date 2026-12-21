import { useState, type ReactNode } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import type { z } from 'zod';
import { Button, EmptyState, FormField, IconButton, Modal, SortableList } from '@/components/ui';
import { EntityForm } from './EntityForm';
import { useReadOnly } from './fields';

/**
 * An array field of objects (with `id`) edited through a nested modal form.
 * Items can be added, edited, removed and reordered while the parent record is unsaved.
 */
export function SubListField<T extends { id: string }>({
  name,
  label,
  singular,
  schema,
  defaults,
  summary,
  children,
  max,
}: {
  name: string;
  label: string;
  singular: string;
  schema: z.ZodType<any, any>;
  defaults: () => T;
  summary: (item: T, index: number) => ReactNode;
  children: ReactNode | ((form: any) => ReactNode);
  max?: number;
}) {
  const { control } = useFormContext();
  const readOnly = useReadOnly();
  const [editing, setEditing] = useState<{ index: number | null; item: T } | null>(null);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const items: T[] = field.value ?? [];
        const full = max !== undefined && items.length >= max;
        return (
          <FormField label={label} error={fieldState.error?.message}>
            {items.length === 0 ? (
              <div className="rounded-md border border-dashed border-gs-light">
                <EmptyState
                  title={`No ${label.toLowerCase()} yet`}
                  description={readOnly ? undefined : 'Optional.'}
                />
              </div>
            ) : (
              <SortableList
                items={items}
                getId={(i) => i.id}
                disabled={readOnly}
                onReorder={field.onChange}
                renderItem={(item, i) => (
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1 text-sm">{summary(item, i)}</div>
                    <IconButton
                      icon={readOnly ? 'eye' : 'pencil'}
                      label={`Edit ${singular.toLowerCase()}`}
                      onClick={() => setEditing({ index: i, item })}
                    />
                    {!readOnly && (
                      <IconButton
                        icon="trash"
                        label={`Remove ${singular.toLowerCase()}`}
                        onClick={() => field.onChange(items.filter((_, j) => j !== i))}
                      />
                    )}
                  </div>
                )}
              />
            )}
            {!readOnly && (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  icon="plus"
                  disabled={full}
                  onClick={() => setEditing({ index: null, item: defaults() })}
                >
                  Add {singular.toLowerCase()}
                </Button>
                {full && <span className="ml-2 text-xs text-gs-medium">Maximum of {max} reached.</span>}
              </div>
            )}
            <Modal
              open={!!editing}
              onClose={() => setEditing(null)}
              title={editing?.index === null ? `Add ${singular.toLowerCase()}` : singular}
              size="md"
            >
              {editing && (
                <EntityForm<T>
                  schema={schema}
                  initial={editing.item}
                  readOnly={readOnly}
                  submitLabel={editing.index === null ? 'Add' : 'Update'}
                  onCancel={() => setEditing(null)}
                  onSubmit={(v) => {
                    field.onChange(
                      editing.index === null
                        ? [...items, v]
                        : items.map((x, j) => (j === editing.index ? v : x)),
                    );
                    setEditing(null);
                  }}
                >
                  {children}
                </EntityForm>
              )}
            </Modal>
          </FormField>
        );
      }}
    />
  );
}

export const tempId = () => Math.random().toString(36).slice(2, 10);
