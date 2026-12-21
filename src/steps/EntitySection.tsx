import { useCallback, useState, type ReactNode } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  IconButton,
  Modal,
  Table,
  type Column,
} from '@/components/ui';
import type { EntityFormProps } from '@/components/form/EntityForm';
import { userName } from '@/domain/state';
import type { EntityDataMap, EntityKey, Rec } from '@/domain/types';
import { useRecords, useUserById } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';
import { useStep } from './StepContext';

type Mode = { kind: 'create' } | { kind: 'edit'; id: string } | { kind: 'view'; id: string };

export interface EntitySectionProps<K extends EntityKey> {
  entity: K;
  title: ReactNode;
  description?: ReactNode;
  singular: string;
  columns: Column<Rec<EntityDataMap[K]>>[];
  defaults: () => EntityDataMap[K];
  renderForm: (props: EntityFormProps<EntityDataMap[K]> & { recordId?: string }) => ReactNode;
  /** Cross-record validation; return an error message to block saving. */
  validate?: (
    data: EntityDataMap[K],
    recordId: string | undefined,
    all: Rec<EntityDataMap[K]>[],
  ) => string | null;
  /** Transform before saving (e.g. computed fields). */
  beforeSave?: (data: EntityDataMap[K], recordId: string | undefined) => EntityDataMap[K];
  modalSize?: 'sm' | 'md' | 'lg' | 'xl';
  rows?: Rec<EntityDataMap[K]>[];
  emptyHint?: ReactNode;
  headerExtra?: ReactNode;
}

/**
 * List + add/edit/view modal for one entity.
 * Seeded records are view-only; nothing can be deleted (setup only).
 */
export function EntitySection<K extends EntityKey>(props: EntitySectionProps<K>) {
  const {
    entity,
    title,
    description,
    singular,
    columns,
    defaults,
    renderForm,
    validate,
    beforeSave,
    modalSize = 'md',
    emptyHint,
    headerExtra,
  } = props;
  const { editable } = useStep();
  const allRows = useRecords(entity) as Rec<EntityDataMap[K]>[];
  const rows = props.rows ?? allRows;
  const userById = useUserById();
  const { addRecord, updateRecord } = useOnboarding.getState();
  const [mode, setMode] = useState<Mode | null>(null);

  const close = useCallback(() => setMode(null), []);

  const submit = (data: EntityDataMap[K]) => {
    const recordId = mode?.kind === 'edit' ? mode.id : undefined;
    const err = validate?.(data, recordId, allRows);
    if (err) {
      toast.error(err);
      return;
    }
    const final = beforeSave ? beforeSave(data, recordId) : data;
    if (recordId) {
      const res = updateRecord(entity, recordId, final);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
    } else {
      addRecord(entity, final);
    }
    setMode(null);
  };

  const current = mode && mode.kind !== 'create' ? allRows.find((r) => r.id === mode.id) : undefined;

  const actionColumn: Column<Rec<EntityDataMap[K]>> = {
    key: '__actions',
    header: '',
    className: 'w-px whitespace-nowrap text-right',
    render: (r) => {
      const canEdit = editable && r.origin === 'onboarding';
      return (
        <div className="flex items-center justify-end gap-1.5">
          {r.origin === 'seed' ? (
            <Badge tone="neutral">System</Badge>
          ) : (
            <Badge tone="primary" className="hidden md:inline-flex">
              Added by {userName(userById(r.createdBy)).split(' ')[0]}
            </Badge>
          )}
          {canEdit ? (
            <IconButton
              icon="pencil"
              label={`Edit ${singular.toLowerCase()}`}
              onClick={() => setMode({ kind: 'edit', id: r.id })}
            />
          ) : (
            <IconButton
              icon="eye"
              label={`View ${singular.toLowerCase()}`}
              onClick={() => setMode({ kind: 'view', id: r.id })}
            />
          )}
        </div>
      );
    },
  };

  return (
    <Card>
      <CardHeader
        title={title}
        description={description}
        actions={
          <>
            {headerExtra}
            {editable && (
              <Button icon="plus" size="sm" onClick={() => setMode({ kind: 'create' })}>
                Add {singular.toLowerCase()}
              </Button>
            )}
          </>
        }
      />
      <Table
        columns={[...columns, actionColumn]}
        rows={rows}
        rowKey={(r) => r.id}
        empty={
          <EmptyState
            title={`No ${typeof title === 'string' ? title.toLowerCase() : 'records'} yet`}
            description={emptyHint ?? (editable ? `Add the first ${singular.toLowerCase()}.` : undefined)}
          />
        }
      />
      <Modal
        open={!!mode}
        onClose={close}
        size={modalSize}
        title={
          mode?.kind === 'create'
            ? `Add ${singular.toLowerCase()}`
            : mode?.kind === 'edit'
              ? `Edit ${singular.toLowerCase()}`
              : singular
        }
      >
        {mode && (
          <div className="flex flex-col gap-4">
            {mode.kind === 'view' && current?.origin === 'seed' && (
              <Alert tone="info">
                System records come with every new account and are read-only during onboarding, you can modify
                them on the app.
              </Alert>
            )}
            {renderForm({
              initial: current ? current.data : defaults(),
              readOnly: mode.kind === 'view',
              onSubmit: submit,
              onCancel: close,
              recordId: current?.id,
            })}
          </div>
        )}
      </Modal>
    </Card>
  );
}

/** Helper for unique-name validation. */
export const uniqueName =
  <T,>(get: (d: T) => string, label = 'name') =>
  (data: T, id: string | undefined, all: Rec<T>[]) =>
    all.some((r) => r.id !== id && get(r.data).trim().toLowerCase() === get(data).trim().toLowerCase())
      ? `Another record already uses this ${label}.`
      : null;
