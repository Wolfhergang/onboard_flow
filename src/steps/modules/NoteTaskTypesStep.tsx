import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import { SwitchField, TextField } from '@/components/form/fields';
import { Badge } from '@/components/ui';
import { noteTypeSchema, taskTypeSchema } from '@/domain/schemas';
import {
  ImpactMultiplierField,
  ImpactMultiplierName,
  WeightedTierField,
  WeightedTierName,
} from '@/components/form/catalogFields';
import type { NoteTypeData, Rec, TaskTypeData } from '@/domain/types';
import { EntitySection, uniqueName } from '../EntitySection';

export function NoteTaskTypesStep() {
  return (
    <div className="flex flex-col gap-6">
      <EntitySection
        entity="noteTypes"
        title="Note types"
        singular="Note type"
        description="Kinds of notes managers write about team members, and how each affects the score."
        defaults={(): NoteTypeData => ({
          name: '',
          description: '',
          weightedTierId: '' as unknown as number,
          impactMultiplierId: '' as unknown as number,
          // Not editable: new note types are never the default (the system "General" type is).
          isDefault: false,
          sendNotification: false,
          notifyManagementUser: false,
          readAcknowledgement: false,
        })}
        validate={(d, id, all: Rec<NoteTypeData>[]) => uniqueName((x: NoteTypeData) => x.name)(d, id, all)}
        columns={[
          { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
          {
            key: 't',
            header: 'Importance',
            render: (r) => <WeightedTierName id={r.data.weightedTierId} />,
          },
          {
            key: 'm',
            header: 'Impact',
            render: (r) => <ImpactMultiplierName id={r.data.impactMultiplierId} />,
          },
          {
            key: 'f',
            header: 'Flags',
            render: (r) => (
              <span className="flex flex-wrap gap-1">
                {r.data.isDefault && <Badge tone="primary">Default</Badge>}
                {r.data.sendNotification && <Badge>Email member</Badge>}
                {r.data.notifyManagementUser && <Badge>Email managers</Badge>}
                {r.data.readAcknowledgement && <Badge>Read receipt</Badge>}
              </span>
            ),
          },
        ]}
        renderForm={({ recordId: _r, ...p }) => (
          <EntityForm<NoteTypeData> schema={noteTypeSchema} {...p}>
            <FormGrid>
              <TextField name="name" label="Name" required maxLength={25} />
              <TextField name="description" label="Internal description" required maxLength={155} />
              <WeightedTierField name="weightedTierId" label="Level of importance" required />
              <ImpactMultiplierField name="impactMultiplierId" label="Note impact multiplier" required />
            </FormGrid>
            <FormGrid>
              <SwitchField name="sendNotification" label="Notify team member by email" />
              <SwitchField name="notifyManagementUser" label="Notify management users via email" />
              <SwitchField name="readAcknowledgement" label="Require a read receipt" />
            </FormGrid>
          </EntityForm>
        )}
      />

      <EntitySection
        entity="taskTypes"
        title="Task types"
        singular="Task type"
        description="Categories for tasks. The system types are used by certificates and skill reviews."
        defaults={(): TaskTypeData => ({ name: '', description: '' })}
        validate={uniqueName((d: TaskTypeData) => d.name)}
        columns={[
          { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
          { key: 'd', header: 'Internal description', render: (r) => r.data.description || '—' },
        ]}
        renderForm={({ recordId: _r, ...p }) => (
          <EntityForm<TaskTypeData> schema={taskTypeSchema} {...p}>
            <TextField name="name" label="Name" required maxLength={55} />
            <TextField name="description" label="Internal description" maxLength={155} />
          </EntityForm>
        )}
      />
    </div>
  );
}
