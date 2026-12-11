import { Controller, useFormContext } from 'react-hook-form';
import { EntityForm, FormGrid, FormSection } from '@/components/form/EntityForm';
import {
  CheckboxField,
  MultiSelectField,
  RadioField,
  SelectField,
  SwitchField,
  TextAreaField,
  TextField,
  useReadOnly,
} from '@/components/form/fields';
import { Badge, Button, FormField, IconButton, Select } from '@/components/ui';
import {
  ACTIONS,
  ANNIVERSARY_REFINERS,
  COMPETITION_REFINERS,
  CONTEXTUAL_USER,
  DUE_UNITS,
  EVENTS,
  RECIPIENT_TITLES,
  RECIPIENTS_BY_ACTION,
  TASK_STATUS_REFINERS,
} from '@/domain/catalog/automations';
import { automationSchema } from '@/domain/schemas';
import type { AutomationData } from '@/domain/types';
import { useDerivedSteps, useJobTypeOptions, useLocationOptions, useOptions, usePeopleOptions } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

export const emptyAutomation = (): AutomationData => ({
  name: '',
  eventCode: '' as unknown as number,
  refiner1: '',
  refiner2: '',
  workAnniversaryYear: '',
  actionCode: '' as unknown as number,
  taskKind: 1,
  taskTitle: '',
  taskDescription: '',
  taskTypeId: '',
  taskIsGroup: false,
  taskIsPrivate: false,
  dueNumber: '',
  dueUnit: 1,
  skillReviewTrainingId: '',
  skillReviewDescription: '',
  emailSubject: '',
  emailBody: '',
  smsText: '',
  pushTitle: '',
  pushText: '',
  announcementTitle: '',
  announcementText: '',
  announcementEmail: true,
  announcementPush: true,
  announcementSms: false,
  assignPointsQuantity: '',
  assignPointsReason: '',
  recipientCode: '' as unknown as number,
  recipientEmail: '',
  recipientPhoneNumber: '',
  recipientSelectedUsers: [],
  recipientLocationsJobTypes: [],
});

const eventTitle = (c: number) => EVENTS.find((e) => e.code === c)?.title ?? '…';
const actionTitle = (c: number) => ACTIONS.find((a) => a.code === c)?.title ?? '…';

function CriteriaRows() {
  const { control } = useFormContext<AutomationData>();
  const readOnly = useReadOnly();
  const locations = useLocationOptions();
  const jobTypes = useJobTypeOptions();
  return (
    <Controller
      control={control}
      name="recipientLocationsJobTypes"
      render={({ field, fieldState }) => {
        const rows = field.value;
        const update = (i: number, patch: Partial<(typeof rows)[number]>) => field.onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
        return (
          <FormField label="Users matching" required error={fieldState.error?.message}>
            <div className="flex flex-col gap-2">
              {rows.map((r, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Select value={r.locationId} disabled={readOnly} placeholder="Any location" options={locations} onChange={(e) => update(i, { locationId: e.target.value })} />
                  <span className="text-xs text-gs-medium">and</span>
                  <Select value={r.jobTypeId} disabled={readOnly} placeholder="Any job type" options={jobTypes} onChange={(e) => update(i, { jobTypeId: e.target.value })} />
                  {!readOnly && <IconButton icon="x" label="Remove row" onClick={() => field.onChange(rows.filter((_, j) => j !== i))} />}
                </div>
              ))}
              {!readOnly && (
                <div>
                  <Button size="sm" variant="outline" icon="plus" onClick={() => field.onChange([...rows, { locationId: '', jobTypeId: '' }])}>
                    Add criteria
                  </Button>
                </div>
              )}
            </div>
          </FormField>
        );
      }}
    />
  );
}

function DueFields({ label }: { label: string }) {
  return (
    <FormGrid>
      <TextField name="dueNumber" label={label} required maxLength={4} placeholder="e.g. 5" />
      <SelectField name="dueUnit" label="Unit" numeric options={DUE_UNITS} placeholder={undefined} />
    </FormGrid>
  );
}

function AutomationFields() {
  const { watch, setValue } = useFormContext<AutomationData>();
  const derived = useDerivedSteps();
  const levels = useOptions('levels', (d) => d.name);
  const noteTypes = useOptions('noteTypes', (d) => d.name);
  const taskTypes = useOptions('taskTypes', (d) => d.name);
  const skills = useOptions('skills', (d) => d.name);
  const people = usePeopleOptions();
  const event = Number(watch('eventCode'));
  const action = Number(watch('actionCode'));
  const recipient = Number(watch('recipientCode'));
  const refiner1 = watch('refiner1');
  const taskKind = Number(watch('taskKind'));
  const skillReviewsAvailable = derived.includes('skills');
  const recipientOptions = (RECIPIENTS_BY_ACTION[action] ?? [])
    .filter((c) => !(c === 1 && !CONTEXTUAL_USER[event]))
    .map((c) => ({ value: c, label: RECIPIENT_TITLES[c] }));

  const refinerOptions =
    event === 2 ? levels : event === 3 ? COMPETITION_REFINERS : event === 4 ? ANNIVERSARY_REFINERS : event === 6 ? TASK_STATUS_REFINERS : event === 7 ? noteTypes : [];
  const refinerLabel = EVENTS.find((e) => e.code === event)?.refiner;

  return (
    <>
      <TextField name="name" label="Automation name" required maxLength={100} />

      <FormSection title="When…">
        <FormGrid cols={3}>
          <SelectField
            name="eventCode"
            label="Event"
            required
            numeric
            options={EVENTS.map((e) => ({ value: e.code, label: e.title }))}
            onValueChange={() => {
              setValue('refiner1', '');
              setValue('refiner2', '');
              setValue('workAnniversaryYear', '');
              setValue('recipientCode', '' as unknown as number);
            }}
          />
          {refinerLabel && <SelectField name="refiner1" label={refinerLabel} required options={refinerOptions} />}
          {event === 6 && <SelectField name="refiner2" label="Task type" required options={taskTypes} />}
          {event === 4 && refiner1 === '5' && <TextField name="workAnniversaryYear" label="Year" required maxLength={2} />}
        </FormGrid>
      </FormSection>

      <FormSection title="Then…">
        <FormGrid cols={3}>
          <SelectField
            name="actionCode"
            label="Action"
            required
            numeric
            options={ACTIONS.map((a) => ({ value: a.code, label: a.title }))}
            onValueChange={() => setValue('recipientCode', '' as unknown as number)}
          />
          {action === 1 && (
            <RadioField
              name="taskKind"
              label="Create a"
              options={[
                { value: 1, label: 'Task' },
                ...(skillReviewsAvailable ? [{ value: 2, label: 'Skill review' }] : []),
              ]}
            />
          )}
        </FormGrid>

        {action === 1 && taskKind !== 2 && (
          <div className="flex flex-col gap-4">
            <FormGrid>
              <TextField name="taskTitle" label="Task title" required maxLength={40} />
              <SelectField name="taskTypeId" label="Task type" required options={taskTypes} />
            </FormGrid>
            <TextAreaField name="taskDescription" label="Description" maxLength={1000} />
            <div className="flex gap-6">
              <CheckboxField name="taskIsGroup" label="Group task" />
              <CheckboxField name="taskIsPrivate" label="Private" />
            </div>
            <DueFields label="Due after" />
          </div>
        )}
        {action === 1 && taskKind === 2 && (
          <div className="flex flex-col gap-4">
            <SelectField name="skillReviewTrainingId" label="Skill" required options={skills} />
            <TextAreaField name="skillReviewDescription" label="Description" maxLength={1000} />
            <DueFields label="Due after" />
          </div>
        )}
        {action === 2 && (
          <div className="flex flex-col gap-4">
            <TextField name="emailSubject" label="Subject" required maxLength={100} />
            <TextAreaField name="emailBody" label="Body" required rows={5} hint="Placeholders: <<user_name>>, <<tenant_name>>" />
          </div>
        )}
        {action === 3 && <TextAreaField name="smsText" label="SMS text" required maxLength={160} />}
        {action === 4 && (
          <FormGrid>
            <TextField name="pushTitle" label="Title" required maxLength={40} />
            <TextField name="pushText" label="Text" required maxLength={140} />
          </FormGrid>
        )}
        {action === 5 && (
          <div className="flex flex-col gap-4">
            <TextField name="announcementTitle" label="Announcement title" required maxLength={40} />
            <TextAreaField name="announcementText" label="Announcement text" required maxLength={1000} />
            <div className="flex flex-wrap gap-6">
              <SwitchField name="announcementEmail" label="Email" />
              <SwitchField name="announcementPush" label="Push" />
              <SwitchField name="announcementSms" label="SMS" />
            </div>
            <DueFields label="Ends after" />
          </div>
        )}
        {action === 6 && (
          <FormGrid>
            <TextField name="assignPointsQuantity" label="Points" required maxLength={6} hint="Negative to deduct" />
            <TextField name="assignPointsReason" label="Reason" required maxLength={160} />
          </FormGrid>
        )}
      </FormSection>

      {action > 0 && (
        <FormSection title="For…">
          <SelectField name="recipientCode" label="Recipient" required numeric options={recipientOptions} />
          {recipient === 1 && CONTEXTUAL_USER[event] && (
            <p className="text-sm text-gs-medium">The user who {CONTEXTUAL_USER[event]}.</p>
          )}
          {recipient === 3 && <TextField name="recipientPhoneNumber" label="Phone number" type="tel" required />}
          {recipient === 6 && <TextField name="recipientEmail" label="Email address" type="email" required />}
          {recipient === 5 && <MultiSelectField name="recipientSelectedUsers" label="Users" required options={people} />}
          {recipient === 4 && <CriteriaRows />}
        </FormSection>
      )}
    </>
  );
}

export function AutomationsStep() {
  return (
    <EntitySection
      entity="automations"
      title="Automations"
      singular="Automation"
      description="Optional. When an event happens, do something for someone."
      modalSize="lg"
      emptyHint="Automations are optional — you can complete this step without adding any."
      defaults={emptyAutomation}
      validate={uniqueName((d: AutomationData) => d.name)}
      columns={[
        { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
        {
          key: 'rule',
          header: 'Rule',
          render: (r) => (
            <span className="text-sm">
              When <Badge tone="info">{eventTitle(r.data.eventCode)}</Badge> then <Badge tone="primary">{actionTitle(r.data.actionCode)}</Badge> for{' '}
              <Badge>{RECIPIENT_TITLES[r.data.recipientCode]}</Badge>
            </span>
          ),
        },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<AutomationData> schema={automationSchema} {...p}>
          <AutomationFields />
        </EntityForm>
      )}
    />
  );
}
