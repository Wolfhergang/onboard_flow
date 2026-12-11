import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import { SelectField, TextField } from '@/components/form/fields';
import { PageHeader } from '@/components/layout/TopNav';
import { StatusBadge, StepNumber } from '@/components/StepBits';
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, IconButton, Modal, MultiSelect, Table } from '@/components/ui';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { isExpired, LOCK_TTL_MS } from '@/domain/logic/locks';
import { stepStatus } from '@/domain/logic/derive';
import { collaboratorSchema } from '@/domain/schemas';
import { userName } from '@/domain/state';
import type { User } from '@/domain/types';
import { useDerivedSteps, useNow, useRoleOptions } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';

export function TeamPage() {
  const { t } = useTranslation();
  const data = useOnboarding();
  const derived = useDerivedSteps();
  const roleOptions = useRoleOptions();
  const now = useNow(5000);
  const [adding, setAdding] = useState(false);
  const roleName = (id: string) => roleOptions.find((r) => r.value === id)?.label ?? '—';
  const userOptions = data.users.filter((u) => !u.isAdmin).map((u) => ({ value: u.id, label: userName(u) }));
  const activeLocks = Object.entries(data.locks).filter(([, l]) => !isExpired(l, now));

  return (
    <>
      <PageHeader
        title={t('Team & assignments')}
        description={t('Add the people who will help with onboarding, then assign them to setup steps. A step can have several assignees; Only the Administrator can see and edit every step.')}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
        <Card>
          <CardHeader
            title={t('Collaborators')}
            description={t('Platform users who can work on steps.')}
            actions={
              <Button size="sm" icon="plus" onClick={() => setAdding(true)}>
                {t('Add collaborator')}
              </Button>
            }
          />
          <ul className="divide-y divide-gs-lightest">
            {data.users.map((u) => (
              <li key={u.id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={userName(u)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-secondary">
                    {userName(u)} {u.isAdmin && <Badge tone="primary">{t('Admin')}</Badge>}
                  </p>
                  <p className="truncate text-xs text-gs-medium">
                    {u.email} · {roleName(u.roleId)}
                  </p>
                </div>
                <Badge>{derived.filter((s) => data.stepState[s].assignees.includes(u.id)).length} {t('steps')}</Badge>
              </li>
            ))}
          </ul>
          {data.users.length === 1 && (
            <p className="px-5 pb-4 text-xs text-gs-medium">{t('Only you so far. Add collaborators to share the work.')}</p>
          )}
        </Card>

        <Card>
          <CardHeader title={t('Step assignments')} description={t('Assignees only see the steps assigned to them.')} />
          <Table
            rows={derived}
            rowKey={(s) => s}
            columns={[
              {
                key: 'step',
                header: t('Step'),
                render: (s) => (
                  <Link to={`/steps/${s}`} className="flex items-center gap-3 hover:underline">
                    <StepNumber number={STEP_BY_ID[s].number} status={stepStatus(data, s)} />
                    <span className="font-medium text-secondary">{t(STEP_BY_ID[s].title)}</span>
                  </Link>
                ),
              },
              { key: 'status', header: t('Status'), render: (s) => <StatusBadge status={stepStatus(data, s)} /> },
              {
                key: 'assignees',
                header: t('Assignees'),
                className: 'min-w-72',
                render: (s) =>
                  data.stepState[s].completedAt ? (
                    <span className="text-xs text-gs-medium">
                      {data.stepState[s].assignees.map((id) => userName(data.users.find((u) => u.id === id))).join(', ') || '—'}
                    </span>
                  ) : (
                    <MultiSelect
                      value={data.stepState[s].assignees}
                      onChange={(v) => data.setAssignees(s, v)}
                      options={userOptions}
                      placeholder={userOptions.length ? t('Assign people…') : t('Add collaborators first')}
                      disabled={!userOptions.length}
                    />
                  ),
              },
            ]}
          />
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title={t('Active edit locks')}
          description={t('Records currently open for editing. Locks expire after {{m}} minutes without activity; you can release them now.', { m: LOCK_TTL_MS / 60000 })}
        />
        {activeLocks.length === 0 ? (
          <EmptyState icon="unlock" title={t('No active locks')} />
        ) : (
          <Table
            rows={activeLocks}
            rowKey={([k]) => k}
            columns={[
              { key: 'record', header: t('Record'), render: ([k]) => <code className="text-xs">{k}</code> },
              { key: 'user', header: t('Held by'), render: ([, l]) => userName(data.users.find((u) => u.id === l.userId)) },
              {
                key: 'exp',
                header: t('Expires in'),
                render: ([, l]) => `${Math.max(0, Math.ceil((l.lastActivity + LOCK_TTL_MS - now) / 60000))} min`,
              },
              {
                key: 'a',
                header: '',
                className: 'w-px',
                render: ([k]) => (
                  <IconButton
                    icon="unlock"
                    label={t('Force-release lock')}
                    onClick={() => {
                      data.forceReleaseLock(k);
                      toast.success(t('Lock released.'));
                    }}
                  />
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal open={adding} onClose={() => setAdding(false)} title={t('Add collaborator')} size="sm">
        <EntityForm<Pick<User, 'firstName' | 'lastName' | 'email' | 'roleId'>>
          schema={collaboratorSchema}
          initial={{ firstName: '', lastName: '', email: '', roleId: '' }}
          readOnly={false}
          submitLabel={t('Add')}
          onCancel={() => setAdding(false)}
          onSubmit={(v) => {
            const res = data.addCollaborator(v);
            if (!res.ok) return toast.error(res.error);
            toast.success(t('Collaborator added.'));
            setAdding(false);
          }}
        >
          <p className="text-sm text-gs-medium">
            {t('Creates a platform user with just a name, email and role. Location, job type and the rest of the profile can be completed later.')}
          </p>
          <FormGrid>
            <TextField name="firstName" label="First name" required />
            <TextField name="lastName" label="Last name" required />
          </FormGrid>
          <TextField name="email" label="Email" type="email" required />
          <SelectField name="roleId" label="Role" required options={roleOptions} />
        </EntityForm>
      </Modal>
    </>
  );
}
