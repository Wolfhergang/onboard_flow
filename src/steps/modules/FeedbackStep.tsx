import { useState } from 'react';
import { EntityForm } from '@/components/form/EntityForm';
import { CheckboxField, MultiSelectField, TextField } from '@/components/form/fields';
import { Badge, Card, CardHeader, SortableList, Tabs } from '@/components/ui';
import { feedbackQuestionSchema } from '@/domain/schemas';
import type { FeedbackQuestionData } from '@/domain/types';
import { useLocationOptions, useRecords } from '@/store/hooks';
import { useOnboarding } from '@/store/onboarding';
import { EntitySection } from '../EntitySection';
import { useStep } from '../StepContext';

type Cat = FeedbackQuestionData['category'];

export function FeedbackStep() {
  const [cat, setCat] = useState<Cat>('Manager');
  const { editable } = useStep();
  const all = useRecords('feedbackQuestions');
  const patchRecords = useOnboarding((s) => s.patchRecords);
  const locationOptions = useLocationOptions();
  const rows = all.filter((r) => r.data.category === cat).sort((a, b) => a.data.sequence - b.data.sequence);

  return (
    <div className="flex flex-col gap-6">
      <Tabs<Cat>
        value={cat}
        onChange={setCat}
        tabs={[
          {
            value: 'Manager',
            label: 'About manager',
            badge: <Badge>{all.filter((r) => r.data.category === 'Manager').length}</Badge>,
          },
          {
            value: 'Location',
            label: 'About location',
            badge: <Badge>{all.filter((r) => r.data.category === 'Location').length}</Badge>,
          },
        ]}
      />
      <EntitySection
        key={cat}
        entity="feedbackQuestions"
        title={cat === 'Manager' ? 'Questions about managers' : 'Questions about locations'}
        singular="Feedback question"
        description="Team members answer every question on a 5-star scale."
        rows={rows}
        defaults={(): FeedbackQuestionData => ({
          category: cat,
          question: '',
          isRequired: false,
          locationIds: [],
          sequence: Math.max(0, ...rows.map((r) => r.data.sequence)) + 1,
        })}
        validate={(d, id) =>
          rows.some(
            (r) => r.id !== id && r.data.question.trim().toLowerCase() === d.question.trim().toLowerCase(),
          )
            ? 'This question already exists.'
            : null
        }
        columns={[
          { key: 's', header: '#', render: (r) => r.data.sequence },
          {
            key: 'q',
            header: 'Question',
            render: (r) => <span className="font-medium">{r.data.question}</span>,
          },
          ...(cat === 'Location'
            ? [
                {
                  key: 'l',
                  header: 'Locations',
                  render: (r: (typeof rows)[number]) =>
                    r.data.locationIds
                      .map((id) => locationOptions.find((o) => o.value === id)?.label)
                      .join(', '),
                },
              ]
            : []),
          {
            key: 'r',
            header: 'Required',
            render: (r) => (r.data.isRequired ? <Badge tone="primary">Required</Badge> : 'Optional'),
          },
        ]}
        renderForm={({ recordId: _r, ...p }) => (
          <EntityForm<FeedbackQuestionData> schema={feedbackQuestionSchema} {...p}>
            <TextField name="question" label="Question" required maxLength={155} />
            {cat === 'Location' && (
              <MultiSelectField name="locationIds" label="Locations" required options={locationOptions} />
            )}
            <CheckboxField name="isRequired" label="Required" />
            <p className="text-xs text-gs-medium">
              Answers use a fixed 5-star scale (Very Unsatisfied … Very Satisfied).
            </p>
          </EntityForm>
        )}
      />
      {editable && rows.length > 1 && (
        <Card>
          <CardHeader title="Question order" description="Drag to change the order team members see." />
          <div className="p-4">
            <SortableList
              items={rows}
              getId={(r) => r.id}
              onReorder={(next) =>
                patchRecords(
                  'feedbackQuestions',
                  next.map((r, i) => ({ id: r.id, data: { sequence: i + 1 } })),
                )
              }
              renderItem={(r) => <span className="text-sm">{r.data.question}</span>}
            />
          </div>
        </Card>
      )}
    </div>
  );
}
