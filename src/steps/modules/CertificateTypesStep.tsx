import { EntityForm } from '@/components/form/EntityForm';
import { CheckboxField, MultiSelectField, TextField } from '@/components/form/fields';
import { Badge } from '@/components/ui';
import { certificateTypeSchema } from '@/domain/schemas';
import type { CertificateTypeData } from '@/domain/types';
import { useJobTypeOptions } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

export function CertificateTypesStep() {
  const jobTypeOptions = useJobTypeOptions();
  return (
    <EntitySection
      entity="certificateTypes"
      title="Certificate types"
      singular="Certificate type"
      description="Certificates team members must hold, e.g. Food Handler or Forklift License."
      defaults={(): CertificateTypeData => ({ name: '', jobTypeIds: [], description: '', autoAssign: false })}
      validate={uniqueName((d: CertificateTypeData) => d.name)}
      columns={[
        { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
        {
          key: 'j',
          header: 'Job types',
          render: (r) =>
            r.data.jobTypeIds.map((id) => jobTypeOptions.find((o) => o.value === id)?.label).join(', '),
        },
        {
          key: 'a',
          header: 'Auto assignment',
          render: (r) => (r.data.autoAssign ? <Badge tone="primary">Auto</Badge> : 'Manual'),
        },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<CertificateTypeData> schema={certificateTypeSchema} {...p}>
          <TextField name="name" label="Name" required maxLength={55} />
          <MultiSelectField name="jobTypeIds" label="Job types" required options={jobTypeOptions} />
          <TextField name="description" label="Internal description" maxLength={155} />
          <CheckboxField
            name="autoAssign"
            label="Auto assignment: assign this certificate to team members with these job types"
          />
        </EntityForm>
      )}
    />
  );
}
