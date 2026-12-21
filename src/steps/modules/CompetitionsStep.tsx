import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import {
  DateField,
  DualListField,
  FileField,
  MultiSelectField,
  TextAreaField,
  TextField,
} from '@/components/form/fields';
import { Badge } from '@/components/ui';
import { competitionSchema } from '@/domain/schemas';
import type { CompetitionData } from '@/domain/types';
import { useJobTypeOptions, useLocationOptions, usePeopleOptions } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

export function CompetitionsStep() {
  const locationOptions = useLocationOptions();
  const jobTypeOptions = useJobTypeOptions();
  const people = usePeopleOptions();
  return (
    <EntitySection
      entity="competitions"
      title="Competitions"
      singular="Competition"
      description="Optional. Team members compete on points within a date range. You can complete this step without adding any."
      modalSize="lg"
      emptyHint="Competitions are optional — you can complete this step without adding any."
      defaults={(): CompetitionData => ({
        name: '',
        startDate: '',
        endDate: '',
        description: '',
        banner: null,
        locationIds: [],
        jobTypeIds: [],
        employeeIds: [],
      })}
      validate={uniqueName((d: CompetitionData) => d.name)}
      columns={[
        {
          key: 'n',
          header: 'Competition',
          render: (r) => <span className="font-medium">{r.data.name}</span>,
        },
        { key: 'd', header: 'Dates', render: (r) => `${r.data.startDate} → ${r.data.endDate}` },
        { key: 'p', header: 'Participants', render: (r) => <Badge>{r.data.employeeIds.length}</Badge> },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<CompetitionData> schema={competitionSchema} {...p}>
          <TextField name="name" label="Competition name" required maxLength={160} />
          <FormGrid>
            <DateField name="startDate" label="Start date" required />
            <DateField name="endDate" label="End date" required />
          </FormGrid>
          <TextAreaField name="description" label="Description" maxLength={1000} />
          <FileField name="banner" label="Competition image" accept="image/png,image/jpeg" maxSizeMb={5} />
          <FormGrid>
            <MultiSelectField name="locationIds" label="Locations" required options={locationOptions} />
            <MultiSelectField
              name="jobTypeIds"
              label="Job types"
              options={jobTypeOptions}
              placeholder="All job types"
            />
          </FormGrid>
          <DualListField name="employeeIds" label="Participants" required options={people} />
        </EntityForm>
      )}
    />
  );
}
