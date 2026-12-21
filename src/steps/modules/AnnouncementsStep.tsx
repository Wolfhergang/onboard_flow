import { EntityForm, FormGrid, FormSection } from '@/components/form/EntityForm';
import {
  DateField,
  DualListField,
  MultiSelectField,
  RichTextField,
  SwitchField,
  TextField,
} from '@/components/form/fields';
import { Badge } from '@/components/ui';
import { announcementSchema } from '@/domain/schemas';
import type { AnnouncementData } from '@/domain/types';
import { useJobTypeOptions, useLocationOptions, usePeopleOptions } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

export function AnnouncementsStep() {
  const locationOptions = useLocationOptions();
  const jobTypeOptions = useJobTypeOptions();
  const people = usePeopleOptions();
  return (
    <EntitySection
      entity="announcements"
      title="Announcements"
      singular="Announcement"
      description="Optional. Messages sent to team members by location, job type or person, by email, push and SMS."
      modalSize="lg"
      emptyHint="Announcements are optional — you can complete this step without adding any."
      defaults={(): AnnouncementData => ({
        name: '',
        description: '',
        emailNoti: true,
        pushNoti: true,
        smsNoti: true,
        startDate: '',
        endDate: '',
        locationIds: [],
        jobTypeIds: [],
        employeeIds: [],
      })}
      validate={uniqueName((d: AnnouncementData) => d.name, 'title')}
      columns={[
        { key: 'n', header: 'Title', render: (r) => <span className="font-medium">{r.data.name}</span> },
        { key: 'd', header: 'Dates', render: (r) => `${r.data.startDate} → ${r.data.endDate}` },
        {
          key: 'c',
          header: 'Channels',
          render: (r) => (
            <span className="flex gap-1">
              {r.data.emailNoti && <Badge>Email</Badge>}
              {r.data.pushNoti && <Badge>Push</Badge>}
              {r.data.smsNoti && <Badge>SMS</Badge>}
            </span>
          ),
        },
        { key: 'r', header: 'Recipients', render: (r) => <Badge>{r.data.employeeIds.length}</Badge> },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<AnnouncementData> schema={announcementSchema} {...p}>
          <TextField name="name" label="Title" required maxLength={160} />
          <RichTextField name="description" label="Description" required />
          <FormSection title="Channels">
            <div className="flex flex-wrap gap-6">
              <SwitchField name="emailNoti" label="Email" />
              <SwitchField name="pushNoti" label="Push / in-app notification" />
              <SwitchField name="smsNoti" label="SMS" />
            </div>
          </FormSection>
          <FormGrid>
            <DateField name="startDate" label="Start date" required />
            <DateField name="endDate" label="End date" required />
            <MultiSelectField name="locationIds" label="Locations" required options={locationOptions} />
            <MultiSelectField
              name="jobTypeIds"
              label="Job types"
              options={jobTypeOptions}
              placeholder="All job types"
            />
          </FormGrid>
          <DualListField name="employeeIds" label="Recipients" required options={people} />
        </EntityForm>
      )}
    />
  );
}
