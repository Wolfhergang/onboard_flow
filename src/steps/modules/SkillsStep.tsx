import { useMemo, useState } from 'react';
import type { FieldErrors } from 'react-hook-form';
import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import {
  CheckboxField,
  MultiSelectField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/form/fields';
import { OptionListField } from '@/components/form/OptionListField';
import { SubListField, tempId } from '@/components/form/SubListField';
import { Alert, Badge, Tabs } from '@/components/ui';
import { quizQuestionSchema, skillCategorySchema, skillSchema, videoRefSchema } from '@/domain/schemas';
import { WeightedTierField, WeightedTierName } from '@/components/form/catalogFields';
import type { QuizQuestion, SkillCategoryData, SkillData, VideoRef } from '@/domain/types';
import { useJobTypeOptions, useOptions } from '@/store/hooks';
import { useSkillQuizOptionLimits } from '@/store/catalogs';
import { useOnboarding } from '@/store/onboarding';
import { EntitySection, uniqueName } from '../EntitySection';

type Tab = 'details' | 'videos' | 'quiz';

function SkillWizard({
  errors,
  children,
}: {
  errors: FieldErrors<SkillData>;
  children: (tab: Tab) => React.ReactNode;
}) {
  const [tab, setTab] = useState<Tab>('details');
  const dot = (has: boolean) => (has ? <span className="h-2 w-2 rounded-full bg-error" /> : null);
  return (
    <div className="flex flex-col gap-5">
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          {
            value: 'details',
            label: '1. Details',
            badge: dot(!!(errors.name || errors.categoryId || errors.jobTypeIds || errors.description)),
          },
          { value: 'videos', label: '2. Video references', badge: dot(!!errors.videos) },
          { value: 'quiz', label: '3. Quiz', badge: dot(!!errors.quiz) },
        ]}
      />
      <Alert tone="info">
        Explanation PDFs, photo references and uploaded videos can be added later on the platform.
      </Alert>
      {children(tab)}
    </div>
  );
}

export function SkillsStep() {
  const quizLimits = useSkillQuizOptionLimits().data;
  const schema = useMemo(() => skillSchema(quizLimits), [quizLimits]);
  const quizSchema = useMemo(() => quizQuestionSchema(quizLimits), [quizLimits]);
  const jobTypeOptions = useJobTypeOptions();
  const categoryOptions = useOptions('skillCategories', (d) => d.name);
  const videoMax = Number(useOnboarding((s) => s.config.training_master_video_count)) || 10;
  const names = (ids: string[]) =>
    ids.map((id) => jobTypeOptions.find((o) => o.value === id)?.label).join(', ');

  return (
    <div className="flex flex-col gap-6">
      <EntitySection
        entity="skillCategories"
        title="Skill categories"
        singular="Skill category"
        description="Group skills and set how much they weigh in a team member's score."
        defaults={(): SkillCategoryData => ({
          name: '',
          weightedTierId: '' as unknown as number,
          description: '',
        })}
        validate={uniqueName((d: SkillCategoryData) => d.name)}
        columns={[
          { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
          {
            key: 't',
            header: 'Level of importance',
            render: (r) => <WeightedTierName id={r.data.weightedTierId} />,
          },
          { key: 'd', header: 'Description', render: (r) => r.data.description || '—' },
        ]}
        renderForm={({ recordId: _r, ...p }) => (
          <EntityForm<SkillCategoryData> schema={skillCategorySchema} {...p}>
            <TextField name="name" label="Name" required maxLength={55} />
            <WeightedTierField name="weightedTierId" label="Level of importance" required />
            <TextField name="description" label="Description" maxLength={155} />
          </EntityForm>
        )}
      />

      <EntitySection
        entity="skills"
        title="Skills"
        singular="Skill"
        description="Each skill has a category, job types and optional video links and quiz questions."
        emptyHint={categoryOptions.length ? undefined : 'Add a skill category first.'}
        modalSize="lg"
        defaults={(): SkillData => ({
          name: '',
          categoryId: '',
          jobTypeIds: [],
          description: '',
          videos: [],
          quiz: [],
        })}
        validate={uniqueName((d: SkillData) => d.name)}
        columns={[
          { key: 'n', header: 'Skill', render: (r) => <span className="font-medium">{r.data.name}</span> },
          {
            key: 'c',
            header: 'Category',
            render: (r) => categoryOptions.find((o) => o.value === r.data.categoryId)?.label ?? '—',
          },
          { key: 'j', header: 'Job types', render: (r) => names(r.data.jobTypeIds) },
          {
            key: 'm',
            header: 'Materials',
            render: (r) => (
              <span className="flex flex-wrap gap-1">
                <Badge>{r.data.videos.length} videos</Badge>
                <Badge>{r.data.quiz.length} quiz</Badge>
              </span>
            ),
          },
        ]}
        renderForm={({ recordId: _r, ...p }) => (
          <EntityForm<SkillData> schema={schema} {...p}>
            {(form) => (
              <SkillWizard errors={form.formState.errors}>
                {(tab) => (
                  <>
                    <div className={tab === 'details' ? 'flex flex-col gap-4' : 'hidden'}>
                      <FormGrid>
                        <TextField name="name" label="Skill name" required maxLength={55} />
                        <SelectField
                          name="categoryId"
                          label="Skill category"
                          required
                          options={categoryOptions}
                        />
                      </FormGrid>
                      <MultiSelectField
                        name="jobTypeIds"
                        label="Job types"
                        required
                        options={jobTypeOptions}
                      />
                      <TextAreaField name="description" label="Description" rows={4} maxLength={1000} />
                    </div>
                    <div className={tab === 'videos' ? '' : 'hidden'}>
                      <SubListField<VideoRef>
                        name="videos"
                        label="Video references"
                        singular="Video reference"
                        schema={videoRefSchema}
                        max={videoMax}
                        defaults={() => ({
                          id: tempId(),
                          title: '',
                          description: '',
                          source: '',
                          link: '',
                        })}
                        summary={(x) => (
                          <span>
                            <span className="font-medium">{x.title}</span>{' '}
                            <span className="text-gs-medium">
                              · {x.source}: {x.link}
                            </span>
                          </span>
                        )}
                      >
                        <TextField name="title" label="Title" required maxLength={50} />
                        <TextAreaField name="description" label="Description" maxLength={155} />
                        <FormGrid>
                          <SelectField
                            name="source"
                            label="Source"
                            required
                            options={['YouTube', 'Vimeo', 'Other'].map((s) => ({ value: s, label: s }))}
                          />
                          <TextField name="link" label="Link" required type="url" placeholder="https://" />
                        </FormGrid>
                      </SubListField>
                    </div>
                    <div className={tab === 'quiz' ? '' : 'hidden'}>
                      <SubListField<QuizQuestion>
                        name="quiz"
                        label="Quiz questions"
                        singular="Quiz question"
                        schema={quizSchema}
                        defaults={() => ({
                          id: tempId(),
                          question: '',
                          isRequired: false,
                          options: [],
                          correctAnswer: '' as unknown as number,
                          description: '',
                        })}
                        summary={(x) => (
                          <span>
                            <span className="font-medium">{x.question}</span>{' '}
                            <span className="text-gs-medium">· answer: {x.options[x.correctAnswer]}</span>
                            {x.isRequired && (
                              <Badge tone="primary" className="ml-2">
                                Required
                              </Badge>
                            )}
                          </span>
                        )}
                      >
                        {(f: any) => {
                          const opts: string[] = f.watch('options') ?? [];
                          return (
                            <>
                              <CheckboxField name="isRequired" label="Required" />
                              <TextAreaField name="question" label="Question" required maxLength={255} />
                              <OptionListField
                                name="options"
                                maxLength={50}
                                min={quizLimits?.min}
                                max={quizLimits?.max}
                              />
                              <SelectField
                                name="correctAnswer"
                                label="Correct answer"
                                required
                                numeric
                                options={opts.map((o, i) => ({ value: i, label: o }))}
                              />
                              <TextAreaField
                                name="description"
                                label="Description for correct answer"
                                maxLength={100}
                              />
                            </>
                          );
                        }}
                      </SubListField>
                    </div>
                  </>
                )}
              </SkillWizard>
            )}
          </EntityForm>
        )}
      />
    </div>
  );
}
