import { useState } from 'react';
import { EntityForm, FormGrid, FormSection } from '@/components/form/EntityForm';
import { MultiSelectField, NumberField, SelectField, SwitchField, TimeField } from '@/components/form/fields';
import { Alert, Badge, Button, Card, CardHeader } from '@/components/ui';
import { isExpired } from '@/domain/logic/locks';
import { configSchema } from '@/domain/schemas';
import { userName } from '@/domain/state';
import {
  DATE_FORMATS,
  EXTRA_POINT_THRESHOLDS,
  PENDING_INTERACTION_PERIODS,
  TIME_ZONES,
  WEEKDAYS,
} from '@/domain/seed/static';
import { useCurrentUser, useNow, useRoleOptions, useUserById } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';
import { useStep } from '../StepContext';

const KEY = 'config:main';

type ConfigForm = {
  time_zone: string;
  date_format: string;
  time_format: 'HH:mm' | 'HH:mm A';
  points_for_positive_performance: number;
  deduct_enabled: boolean;
  deduct_points: number | '';
  extra_enabled: boolean;
  threshold_score_for_points_calculation: string;
  additional_points_for_points_calculation: number | '';
  cron_points_calculation: string;
  cron_task_overDue: string;
  cron_certificate_expire: string;
  cron_competiton_completion: string;
  cron_points_notification: string;
  notification_mail_all_users: boolean;
  expire_certificate_days_limit: number;
  cron_certificate_report_submission: string;
  cron_report_submission: string;
  cron_360feedback_report_submission: string;
  receive_360feedback_report_on: string;
  cron_announcement: string;
  cron_announcement_on: string;
  pending_interaction_period_days: number;
  cron_checkin: string;
  checkin_points_calculation: boolean;
  allow_multiple_checkin: boolean;
  note_notification_roles: string[];
};

/** account_configuration_detail code→string values  <->  typed form values */
function toForm(c: Record<string, string>): ConfigForm {
  const extra = Number(c.additional_points_for_points_calculation || 0);
  return {
    time_zone: c.time_zone,
    date_format: c.date_format,
    time_format: c.date_time_format.endsWith('A') ? 'HH:mm A' : 'HH:mm',
    points_for_positive_performance: Number(c.points_for_positive_performance),
    deduct_enabled: c.deduct_points_for_negative_performance === 'Yes',
    deduct_points: Number(c.deduct_points),
    extra_enabled: extra > 0,
    threshold_score_for_points_calculation: c.threshold_score_for_points_calculation,
    additional_points_for_points_calculation: extra || '',
    cron_points_calculation: c.cron_points_calculation,
    cron_task_overDue: c.cron_task_overDue,
    cron_certificate_expire: c.cron_certificate_expire,
    cron_competiton_completion: c.cron_competiton_completion,
    cron_points_notification: c.cron_points_notification,
    notification_mail_all_users: c.notification_mail_all_users === '1',
    expire_certificate_days_limit: Number(c.expire_certificate_days_limit),
    cron_certificate_report_submission: c.cron_certificate_report_submission,
    cron_report_submission: c.cron_report_submission,
    cron_360feedback_report_submission: c.cron_360feedback_report_submission,
    receive_360feedback_report_on: c.receive_360feedback_report_on,
    cron_announcement: c.cron_announcement,
    cron_announcement_on: c.cron_announcement_on,
    pending_interaction_period_days: Number(c.pending_interaction_period_days),
    cron_checkin: c.cron_checkin,
    checkin_points_calculation: c.checkin_points_calculation === '1',
    allow_multiple_checkin: c.allow_multiple_checkin === '1',
    note_notification_roles: c.note_notification_roles ? c.note_notification_roles.split(',') : [],
  };
}

function fromForm(f: ConfigForm): Record<string, string> {
  const { time_format, deduct_enabled, extra_enabled, ...rest } = f;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rest)) out[k] = typeof v === 'boolean' ? (v ? '1' : '0') : Array.isArray(v) ? v.join(',') : String(v);
  out.date_time_format = `${f.date_format} ${time_format}`;
  out.deduct_points_for_negative_performance = deduct_enabled ? 'Yes' : 'No';
  out.deduct_points = deduct_enabled ? String(f.deduct_points) : '1';
  out.additional_points_for_points_calculation = extra_enabled ? String(f.additional_points_for_points_calculation) : '0';
  return out;
}

export function ConfigurationsStep() {
  const { editable } = useStep();
  const config = useOnboarding((s) => s.config);
  const updatedBy = useOnboarding((s) => s.configUpdatedBy);
  const lock = useOnboarding((s) => s.locks[KEY]);
  const { acquireLock, releaseLock, touchLock, saveConfig, forceReleaseLock } = useOnboarding.getState();
  const me = useCurrentUser();
  const userById = useUserById();
  const roleOptions = useRoleOptions();
  const now = useNow();
  /** True once this user has started changing the form (and taken the edit lock). */
  const [editing, setEditing] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const liveLock = lock && !isExpired(lock, now) ? lock : undefined;
  const lockedByOther = liveLock && liveLock.userId !== me.id;
  const lostLock = editing && liveLock?.userId !== me.id;

  // Always editable: the edit lock is taken on the first interaction instead of an Edit button.
  const onActivity = () => {
    if (editing) return touchLock(KEY);
    const res = acquireLock(KEY);
    if (!res.ok) return toast.error(`${userName(userById(res.heldBy))} is editing the configuration.`);
    setEditing(true);
  };
  const stop = () => {
    releaseLock(KEY);
    setEditing(false);
    setFormKey((k) => k + 1);
  };

  const opts = (xs: (string | number)[]) => xs.map((x) => ({ value: x, label: String(x) }));
  const times = (pairs: [string, string][]) => pairs.map(([name, label]) => <TimeField key={name} name={name} label={label} required />);

  return (
    <Card>
      <CardHeader
        title="Account configuration"
        description="Defaults come from the platform. Adjust them to your company before people start using the features."
        actions={
          <>
            {updatedBy ? <Badge tone="primary">Saved by {userName(userById(updatedBy))}</Badge> : <Badge>Platform defaults</Badge>}
            {liveLock && (
              <Badge tone="warning" icon="lock">
                {liveLock.userId === me.id ? 'You' : userName(userById(liveLock.userId))}
              </Badge>
            )}
            {lockedByOther && me.isAdmin && (
              <Button size="sm" variant="outline" icon="unlock" onClick={() => forceReleaseLock(KEY)}>
                Release lock
              </Button>
            )}
          </>
        }
      />
      <div className="px-6 pt-5 pb-5">
        {lostLock && (
          <div className="mb-4">
            <Alert tone="error" title="Edit lock lost">
              Your lock expired or was released by the admin. Cancel to reload the configuration and try again.
            </Alert>
          </div>
        )}
        <EntityForm<ConfigForm>
          key={formKey}
          schema={configSchema}
          initial={toForm(config)}
          readOnly={!editable || !!lockedByOther}
          hideFooterWhenReadOnly
          submitLabel="Save configuration"
          onActivity={editable && !lockedByOther ? onActivity : undefined}
          onCancel={stop}
          onSubmit={(v) => {
            const res = saveConfig(fromForm(v));
            if (!res.ok) return toast.error(res.error);
            toast.success('Configuration saved.');
            stop();
          }}
        >
          {(form) => {
            const deduct = form.watch('deduct_enabled');
            const extra = form.watch('extra_enabled');
            return (
              <div className="flex flex-col gap-8">
                <FormSection title="Time zone">
                  <FormGrid cols={3}>
                    <SelectField name="time_zone" label="Time zone" required options={TIME_ZONES} />
                    <SelectField name="date_format" label="Date format" required options={opts(DATE_FORMATS)} />
                    <SelectField
                      name="time_format"
                      label="Time format"
                      required
                      options={[
                        { value: 'HH:mm', label: '24 hour (HH:MM)' },
                        { value: 'HH:mm A', label: '12 hour (HH:MM AM/PM)' },
                      ]}
                    />
                  </FormGrid>
                </FormSection>

                <FormSection title="Points calculation" description="How team members earn and lose points every day.">
                  <FormGrid cols={3}>
                    <NumberField name="points_for_positive_performance" label="Earning points" required min={1} max={9} hint="1–9 points for positive performance" />
                    <TimeField name="cron_points_calculation" label="Calculation time" required />
                  </FormGrid>
                  <FormGrid>
                    <div className="flex flex-col gap-3">
                      <SwitchField name="deduct_enabled" label="Losing points" description="Deduct points for negative performance." />
                      {deduct && <NumberField name="deduct_points" label="Points to deduct" required min={1} max={9} />}
                    </div>
                    <div className="flex flex-col gap-3">
                      <SwitchField name="extra_enabled" label="Award extra points" description="Extra points above a score threshold." />
                      {extra && (
                        <FormGrid>
                          <SelectField name="threshold_score_for_points_calculation" label="Extra point threshold" required options={opts(EXTRA_POINT_THRESHOLDS)} />
                          <NumberField name="additional_points_for_points_calculation" label="Extra points" required min={1} max={999} />
                        </FormGrid>
                      )}
                    </div>
                  </FormGrid>
                </FormSection>

                <FormSection title="Notifications">
                  <FormGrid cols={3}>
                    {times([
                      ['cron_task_overDue', 'Task reminder'],
                      ['cron_certificate_expire', 'Expired certifications'],
                      ['cron_competiton_completion', 'Competition results'],
                      ['cron_points_notification', 'Daily score & level updates'],
                    ])}
                  </FormGrid>
                  <SwitchField name="notification_mail_all_users" label="Send notification mails to all users" description="Including users who have not accepted their invitation yet." />
                </FormSection>

                <FormSection title="Report notifications" description="Digest delivery times.">
                  <FormGrid cols={3}>
                    <SelectField
                      name="expire_certificate_days_limit"
                      label="Certificate expiry days"
                      required
                      numeric
                      options={Array.from({ length: 90 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))}
                    />
                    {times([
                      ['cron_certificate_report_submission', 'Certificate report'],
                      ['cron_report_submission', 'Daily report'],
                      ['cron_360feedback_report_submission', '360 feedback report'],
                    ])}
                    <SelectField name="receive_360feedback_report_on" label="Receive 360 feedback report on" required options={opts(WEEKDAYS)} />
                  </FormGrid>
                </FormSection>

                <FormSection title="Announcements">
                  <FormGrid cols={3}>
                    <TimeField name="cron_announcement" label="Announcement time" required />
                    <SelectField name="cron_announcement_on" label="Receive announcements on" required options={opts(WEEKDAYS)} />
                  </FormGrid>
                </FormSection>

                <FormSection title="Interactions & check-in">
                  <FormGrid cols={3}>
                    <SelectField
                      name="pending_interaction_period_days"
                      label="Pending interaction period"
                      required
                      numeric
                      options={PENDING_INTERACTION_PERIODS.map((d) => ({ value: d, label: `${d} day${d > 1 ? 's' : ''}` }))}
                    />
                    <TimeField name="cron_checkin" label="Check-in duration" required />
                  </FormGrid>
                  <FormGrid>
                    <SwitchField name="checkin_points_calculation" label="Check-in points calculation" />
                    <SwitchField name="allow_multiple_checkin" label="Allow multiple check-ins" />
                  </FormGrid>
                </FormSection>

                <FormSection title="Note notifications" description="Roles notified when a note is added.">
                  <MultiSelectField name="note_notification_roles" label="Notify other users" options={roleOptions} />
                </FormSection>
              </div>
            );
          }}
        </EntityForm>
      </div>
    </Card>
  );
}
