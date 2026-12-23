import { Controller, useFormContext } from 'react-hook-form';
import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import { SelectField, SwitchField, TextField, useReadOnly } from '@/components/form/fields';
import { Accordion, Alert, Badge, FormField, Switch } from '@/components/ui';
import type { Permission } from '@/domain/seed/types';
import { permissionIndex, selectModule, togglePermission } from '@/domain/logic/permissions';
import { roleSchema } from '@/domain/schemas';
import type { RoleData } from '@/domain/types';
import { usePermissionCatalog } from '@/store/catalogs';
import { EntitySection, uniqueName } from '../EntitySection';

function PermissionTree() {
  const { control } = useFormContext<RoleData>();
  const readOnly = useReadOnly();
  const catalog = usePermissionCatalog();
  if (!catalog.data) {
    return (
      <FormField label="Permissions" required>
        {catalog.error ? (
          <Alert tone="error">Couldn't load the permissions: {catalog.error}</Alert>
        ) : (
          <p className="text-sm text-gs-medium">Loading permissions…</p>
        )}
      </FormField>
    );
  }
  const { permissions } = catalog.data;
  const { byId, childrenOf, inModule } = permissionIndex(permissions);
  const modules = [...catalog.data.modules].sort((a, b) => a.sequence - b.sequence || a.id - b.id);
  return (
    <Controller
      control={control}
      name="permissionIds"
      render={({ field, fieldState }) => {
        const selected: number[] = field.value ?? [];
        const row = (p: Permission, depth: number) => {
          const parentOk = !p.parentId || selected.includes(p.parentId);
          return (
            <li key={p.id} style={{ paddingLeft: depth * 20 }} className="py-1.5">
              <Switch
                checked={selected.includes(p.id)}
                disabled={readOnly || !parentOk}
                onChange={(on) => field.onChange(togglePermission(permissions, selected, p.id, on))}
                label={p.name}
                description={p.description}
              />
            </li>
          );
        };
        return (
          <FormField label="Permissions" required error={fieldState.error?.message}>
            <div className="flex flex-col gap-2">
              {modules.map((m) => {
                const perms = [...inModule(m.id)].sort((a, b) => a.sequence - b.sequence);
                if (!perms.length) return null;
                const roots = perms.filter((p) => !p.parentId || byId.get(p.parentId)?.moduleId !== m.id);
                const count = perms.filter((p) => selected.includes(p.id)).length;
                const walk = (p: Permission, depth: number): React.ReactNode[] => [
                  row(p, depth),
                  ...childrenOf(p.id)
                    .filter((c) => c.moduleId === m.id)
                    .sort((a, b) => a.sequence - b.sequence)
                    .flatMap((c) => walk(c, depth + 1)),
                ];
                return (
                  <Accordion
                    key={m.id}
                    title={m.name}
                    aside={
                      <span className="flex items-center gap-3">
                        <Badge tone={count ? 'primary' : 'neutral'}>
                          {count}/{perms.length}
                        </Badge>
                        {!readOnly && (
                          <Switch
                            checked={count === perms.length}
                            onChange={(on) => field.onChange(selectModule(permissions, selected, m.id, on))}
                            label={<span className="text-xs">Select all</span>}
                          />
                        )}
                      </span>
                    }
                  >
                    <ul>{roots.flatMap((p) => walk(p, 0))}</ul>
                  </Accordion>
                );
              })}
            </div>
          </FormField>
        );
      }}
    />
  );
}

function PermissionCount({ ids }: { ids: number[] }) {
  const total = usePermissionCatalog().data?.permissions.length;
  return <>{total === undefined ? ids.length : `${ids.length} / ${total}`}</>;
}

export function RolesStep() {
  return (
    <EntitySection
      entity="roles"
      title="Roles"
      singular="Role"
      description="Admin, Manager and Employee come with every account and can't be changed here. Add custom roles if you need different access."
      modalSize="lg"
      defaults={(): RoleData => ({
        name: '',
        description: '',
        dashboard: 'Employee',
        trackPendingInteractions: true,
        permissionIds: [],
      })}
      validate={uniqueName((d: RoleData) => d.name)}
      columns={[
        { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
        { key: 'desc', header: 'Description', render: (r) => r.data.description || '—' },
        { key: 'dash', header: 'Dashboard', render: (r) => r.data.dashboard },
        {
          key: 'perms',
          header: 'Permissions',
          render: (r) => <PermissionCount ids={r.data.permissionIds} />,
        },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<RoleData> schema={roleSchema} {...p}>
          <FormGrid>
            <TextField name="name" label="Name" required maxLength={50} />
            <TextField name="description" label="Description" maxLength={100} />
            <SelectField
              name="dashboard"
              label="Dashboard"
              required
              options={[
                { value: 'Manager', label: 'Manager' },
                { value: 'Employee', label: 'Employee' },
              ]}
            />
            <SwitchField
              name="trackPendingInteractions"
              label="Track pending interactions"
              description="When off, team members with this role won't appear in Pending Interactions."
              className="pt-6"
            />
          </FormGrid>
          <PermissionTree />
        </EntityForm>
      )}
    />
  );
}
