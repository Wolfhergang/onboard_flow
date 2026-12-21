import { EntityForm } from '@/components/form/EntityForm';
import { RadioField, SwitchField, TextField } from '@/components/form/fields';
import { OptionListField } from '@/components/form/OptionListField';
import { Badge } from '@/components/ui';
import { profileQuestionSchema } from '@/domain/schemas';
import { ADMIN_SETTINGS } from '@/domain/seed/static';
import type { ProfileQuestionData } from '@/domain/types';
import { EntitySection, uniqueName } from '../EntitySection';

export function ProfileQuestionsStep() {
  return (
    <EntitySection
      entity="profileQuestions"
      title="Profile questions"
      singular="Profile question"
      description="Custom fields shown on each team member's profile, e.g. T-shirt size or preferred shift."
      defaults={(): ProfileQuestionData => ({
        question: '',
        required: false,
        answerFormat: 'text',
        options: [],
      })}
      validate={uniqueName((d: ProfileQuestionData) => d.question, 'question')}
      beforeSave={(d) => (d.answerFormat === 'text' ? { ...d, options: [] } : d)}
      columns={[
        {
          key: 'q',
          header: 'Question',
          render: (r) => <span className="font-medium">{r.data.question}</span>,
        },
        {
          key: 'f',
          header: 'Answer format',
          render: (r) =>
            r.data.answerFormat === 'text'
              ? 'Subjective answer'
              : `Multiple choice (${r.data.options.length})`,
        },
        {
          key: 'r',
          header: 'Required',
          render: (r) => (r.data.required ? <Badge tone="primary">Required</Badge> : 'Optional'),
        },
      ]}
      renderForm={({ recordId: _r, ...p }) => (
        <EntityForm<ProfileQuestionData> schema={profileQuestionSchema} {...p}>
          {(form) => (
            <>
              <TextField name="question" label="Question" required maxLength={55} />
              <SwitchField name="required" label="Required" />
              <RadioField
                name="answerFormat"
                label="Answer format"
                required
                options={[
                  { value: 'text', label: 'Subjective answer' },
                  { value: 'multiple_choice', label: 'Multiple choice' },
                ]}
              />
              {form.watch('answerFormat') === 'multiple_choice' ? (
                <OptionListField
                  name="options"
                  min={ADMIN_SETTINGS.dynamicQuestionOptionMin}
                  max={ADMIN_SETTINGS.dynamicQuestionOptionMax}
                />
              ) : (
                <p className="rounded-md bg-gs-bg px-3 py-2 text-sm text-gs-medium">
                  Team members will answer with free text.
                </p>
              )}
            </>
          )}
        </EntityForm>
      )}
    />
  );
}
