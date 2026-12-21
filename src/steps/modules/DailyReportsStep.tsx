import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import {
  CheckboxField,
  MultiSelectField,
  RadioField,
  SelectField,
  TextAreaField,
  TextField,
  useReadOnly,
} from '@/components/form/fields';
import { OptionListField } from '@/components/form/OptionListField';
import { tempId } from '@/components/form/SubListField';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormField,
  IconButton,
  Modal,
  Select,
  SortableList,
} from '@/components/ui';
import { QUESTION_TYPES } from '@/domain/seed/generated';
import { reportGroupSchema, reportQuestionSchema, reportSchema } from '@/domain/schemas';
import type { ReportData, ReportGroup, ReportQuestion } from '@/domain/types';
import { useJobTypeOptions, useLocationOptions, useRecords } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

const typeTitle = (id: number) => QUESTION_TYPES.find((q) => q.id === id)?.title ?? '—';

const emptyQuestion = (groupId: string | null): ReportQuestion => ({
  id: tempId(),
  groupId,
  title: '',
  isRequired: false,
  isPredefined: false,
  questionTypeId: 5,
  options: [],
  entity: '',
  dynamicRemark: false,
  dynamicAllowMultiple: false,
});

/** Groups + questions editor bound to the report form (`groups`, `questions`). */
function ReportBuilder() {
  const { watch, setValue, formState } = useFormContext<ReportData>();
  const readOnly = useReadOnly();
  const groups = watch('groups');
  const questions = watch('questions');
  const [groupEdit, setGroupEdit] = useState<ReportGroup | null>(null);
  const [questionEdit, setQuestionEdit] = useState<ReportQuestion | null>(null);
  const set = <K extends 'groups' | 'questions'>(k: K, v: ReportData[K]) =>
    setValue(k, v as never, { shouldDirty: true, shouldValidate: formState.isSubmitted });

  const reorderWithin = (groupId: string | null, ordered: ReportQuestion[]) => {
    const others = questions.filter((q) => q.groupId !== groupId);
    set('questions', [...others, ...ordered]);
  };

  const questionList = (groupId: string | null) => {
    const list = questions.filter((q) => q.groupId === groupId);
    if (!list.length)
      return (
        <p className="px-1 py-2 text-xs text-gs-component">
          No questions in this {groupId ? 'group' : 'section'}.
        </p>
      );
    return (
      <SortableList
        items={list}
        getId={(q) => q.id}
        disabled={readOnly}
        onReorder={(next) => reorderWithin(groupId, next)}
        renderItem={(q) => (
          <div className="flex items-center gap-2 text-sm">
            <span className="flex-1">
              <span className="font-medium">{q.title}</span>
              <span className="ml-2 text-xs text-gs-medium">{typeTitle(q.questionTypeId)}</span>
              {q.isRequired && (
                <Badge tone="primary" className="ml-2">
                  Required
                </Badge>
              )}
            </span>
            <IconButton
              icon={readOnly ? 'eye' : 'pencil'}
              label="Edit question"
              onClick={() => setQuestionEdit(q)}
            />
            {!readOnly && (
              <IconButton
                icon="trash"
                label="Remove question"
                onClick={() =>
                  set(
                    'questions',
                    questions.filter((x) => x.id !== q.id),
                  )
                }
              />
            )}
          </div>
        )}
      />
    );
  };

  return (
    <FormField
      label="Questions"
      required
      error={
        formState.errors.questions?.message ??
        (formState.errors.questions?.root?.message as string | undefined)
      }
    >
      <div className="flex flex-col gap-3 rounded-md border border-gs-lightest bg-gs-bg p-3">
        {!readOnly && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              icon="plus"
              onClick={() => setGroupEdit({ id: tempId(), name: '', description: '' })}
            >
              Add new group
            </Button>
            <Button size="sm" icon="plus" onClick={() => setQuestionEdit(emptyQuestion(null))}>
              Add new question
            </Button>
          </div>
        )}
        {!groups.length && !questions.length && (
          <EmptyState
            title="No questions yet"
            description="Add groups to organise questions, or add questions directly."
          />
        )}
        {groups.length > 0 && (
          <SortableList
            items={groups}
            getId={(g) => g.id}
            disabled={readOnly}
            onReorder={(next) => set('groups', next)}
            renderItem={(g) => (
              <Card className="p-3 shadow-none">
                <div className="mb-2 flex items-start gap-2">
                  <div className="flex-1">
                    <p className="font-semibold text-secondary">{g.name}</p>
                    {g.description && <p className="text-xs text-gs-medium">{g.description}</p>}
                  </div>
                  {!readOnly && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        icon="plus"
                        onClick={() => setQuestionEdit(emptyQuestion(g.id))}
                      >
                        Question
                      </Button>
                      <IconButton icon="pencil" label="Edit group" onClick={() => setGroupEdit(g)} />
                      <IconButton
                        icon="trash"
                        label="Remove group"
                        onClick={() => {
                          set(
                            'groups',
                            groups.filter((x) => x.id !== g.id),
                          );
                          // Questions of a removed group move to the ungrouped section.
                          set(
                            'questions',
                            questions.map((q) => (q.groupId === g.id ? { ...q, groupId: null } : q)),
                          );
                        }}
                      />
                    </>
                  )}
                </div>
                {questionList(g.id)}
              </Card>
            )}
          />
        )}
        {(questions.some((q) => q.groupId === null) || !groups.length) && questions.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-gs-medium uppercase">
              Ungrouped questions
            </p>
            {questionList(null)}
          </div>
        )}
      </div>

      <Modal open={!!groupEdit} onClose={() => setGroupEdit(null)} title="Question group" size="sm">
        {groupEdit && (
          <EntityForm<ReportGroup>
            schema={reportGroupSchema}
            initial={groupEdit}
            readOnly={readOnly}
            onCancel={() => setGroupEdit(null)}
            onSubmit={(g) => {
              set(
                'groups',
                groups.some((x) => x.id === g.id)
                  ? groups.map((x) => (x.id === g.id ? g : x))
                  : [...groups, g],
              );
              setGroupEdit(null);
            }}
          >
            <TextField name="name" label="Name" required maxLength={255} />
            <TextAreaField name="description" label="Description" maxLength={1000} />
          </EntityForm>
        )}
      </Modal>

      <Modal open={!!questionEdit} onClose={() => setQuestionEdit(null)} title="Question" size="md">
        {questionEdit && (
          <EntityForm<ReportQuestion>
            schema={reportQuestionSchema}
            initial={questionEdit}
            readOnly={readOnly}
            onCancel={() => setQuestionEdit(null)}
            onSubmit={(q) => {
              const clean: ReportQuestion = {
                ...q,
                options: q.questionTypeId === 1 || q.questionTypeId === 2 ? q.options : [],
                entity: q.questionTypeId === 4 ? q.entity : '',
                dynamicRemark: q.questionTypeId === 4 && q.dynamicRemark,
                dynamicAllowMultiple: q.questionTypeId === 4 && q.dynamicAllowMultiple,
              };
              const exists = questions.some((x) => x.id === q.id);
              set(
                'questions',
                exists ? questions.map((x) => (x.id === q.id ? clean : x)) : [...questions, clean],
              );
              setQuestionEdit(null);
            }}
          >
            {(f) => {
              const type = Number(f.watch('questionTypeId'));
              return (
                <>
                  <TextAreaField name="title" label="Question" required maxLength={255} rows={2} />
                  <SelectField
                    name="groupId"
                    label="Group"
                    placeholder="No group"
                    options={groups.map((g) => ({ value: g.id, label: g.name }))}
                    onValueChange={(v) => f.setValue('groupId', v === '' ? null : (v as string))}
                  />
                  <RadioField
                    name="questionTypeId"
                    label="Answer format"
                    required
                    options={QUESTION_TYPES.map((t) => ({ value: t.id, label: t.title }))}
                  />
                  {(type === 1 || type === 2) && <OptionListField name="options" />}
                  {type === 4 && (
                    <>
                      <RadioField
                        name="entity"
                        label="Entity"
                        required
                        options={[
                          { value: 'employee', label: 'Team member' },
                          { value: 'task', label: 'Task' },
                          { value: 'note', label: 'Note' },
                        ]}
                      />
                      <div className="flex gap-6">
                        <CheckboxField name="dynamicRemark" label="Add remark/comment" />
                        <CheckboxField name="dynamicAllowMultiple" label="Allow multiple" />
                      </div>
                    </>
                  )}
                  <CheckboxField name="isRequired" label="Make this report question required" />
                </>
              );
            }}
          </EntityForm>
        )}
      </Modal>
    </FormField>
  );
}

/** Copies another template's groups/questions with fresh ids. */
function cloneStructure(src: ReportData): Pick<ReportData, 'groups' | 'questions'> {
  const map = new Map(src.groups.map((g) => [g.id, tempId()]));
  return {
    groups: src.groups.map((g) => ({ ...g, id: map.get(g.id)! })),
    questions: src.questions.map((q) => ({
      ...q,
      id: tempId(),
      groupId: q.groupId ? (map.get(q.groupId) ?? null) : null,
    })),
  };
}

function CloneFrom() {
  const reports = useRecords('reports');
  const { setValue, getValues } = useFormContext<ReportData>();
  const readOnly = useReadOnly();
  if (readOnly || !reports.length) return null;
  return (
    <FormField
      label="Start from an existing template"
      hint="Copies its groups and questions into this template."
    >
      <Select
        defaultValue=""
        placeholder="Create new report"
        options={reports.map((r) => ({ value: r.id, label: r.data.name }))}
        onChange={(e) => {
          const src = reports.find((r) => r.id === e.target.value);
          if (!src) return;
          const { groups, questions } = cloneStructure(src.data);
          setValue('groups', groups);
          setValue('questions', questions);
          if (!getValues('name')) setValue('name', `${src.data.name} (copy)`.slice(0, 50));
        }}
      />
    </FormField>
  );
}

export function DailyReportsStep() {
  const locationOptions = useLocationOptions();
  const jobTypeOptions = useJobTypeOptions();
  const labels = (opts: { value: string; label: string }[], ids: string[]) =>
    ids.map((id) => opts.find((o) => o.value === id)?.label).join(', ');
  return (
    <EntitySection
      entity="reports"
      title="Daily report templates"
      singular="Report template"
      description="Reports team members submit at the end of the day, assigned by location and job type."
      modalSize="xl"
      defaults={(): ReportData => ({ name: '', locationIds: [], jobTypeIds: [], groups: [], questions: [] })}
      validate={uniqueName((d: ReportData) => d.name)}
      columns={[
        { key: 'n', header: 'Report', render: (r) => <span className="font-medium">{r.data.name}</span> },
        { key: 'l', header: 'Locations', render: (r) => labels(locationOptions, r.data.locationIds) },
        { key: 'j', header: 'Job types', render: (r) => labels(jobTypeOptions, r.data.jobTypeIds) || 'All' },
        {
          key: 'q',
          header: 'Questions',
          render: (r) => `${r.data.questions.length} in ${r.data.groups.length} groups`,
        },
      ]}
      renderForm={({ recordId, ...p }) => (
        <EntityForm<ReportData>
          schema={reportSchema}
          submitLabel={recordId ? 'Update report' : 'Publish report'}
          {...p}
        >
          {!recordId && <CloneFrom />}
          <FormGrid cols={3}>
            <TextField name="name" label="Report name" required maxLength={50} />
            <MultiSelectField name="locationIds" label="Locations" required options={locationOptions} />
            <MultiSelectField
              name="jobTypeIds"
              label="Allow these job types"
              options={jobTypeOptions}
              placeholder="All job types"
            />
          </FormGrid>
          <ReportBuilder />
        </EntityForm>
      )}
    />
  );
}
