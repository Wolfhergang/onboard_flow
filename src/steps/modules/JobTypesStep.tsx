import { EntityForm } from '@/components/form/EntityForm';
import { ColorField, TextField } from '@/components/form/fields';
import { jobTypeSchema } from '@/domain/schemas';
import type { JobTypeData } from '@/domain/types';
import { EntitySection, uniqueName } from '../EntitySection';

export function JobTypesStep() {
  return (
    <EntitySection
      entity="jobTypes"
      title="Job types"
      singular="Job type"
      description="Positions such as Server, Cook or Supervisor. Skills, certificates and reports are linked to job types."
      defaults={(): JobTypeData => ({ name: '', description: '', color: '#ff0000' })}
      validate={uniqueName((d: JobTypeData) => d.name)}
      columns={[
        {
          key: 'name',
          header: 'Name',
          render: (r) => (
            <span className="flex items-center gap-2 font-medium">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: r.data.color }} />
              {r.data.name}
            </span>
          ),
        },
        { key: 'desc', header: 'Internal description', render: (r) => r.data.description || '—' },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<JobTypeData> schema={jobTypeSchema} {...p}>
          <ColorField name="color" label="Color" required />
          <TextField name="name" label="Name" required maxLength={55} />
          <TextField name="description" label="Internal description" maxLength={155} />
        </EntityForm>
      )}
    />
  );
}
