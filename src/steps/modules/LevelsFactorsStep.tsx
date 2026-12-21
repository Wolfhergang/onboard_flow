import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import { MultiSelectField, NumberField, SelectField, TextField } from '@/components/form/fields';
import { Alert, FormField, Input } from '@/components/ui';
import { interactionFactorSchema, levelSchema } from '@/domain/schemas';
import { WEIGHTED_TIERS } from '@/domain/seed/static';
import type { InteractionFactorData, LevelData, Rec } from '@/domain/types';
import { useJobTypeOptions, useRecords } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

const tierOptions = WEIGHTED_TIERS.map((t) => ({ value: t.id, label: `${t.name} (${t.score})` }));

/** Levels are contiguous point ranges: each level starts right after the previous one ends. */
export function nextLevelStart(levels: Rec<LevelData>[], excludeId?: string) {
  const sorted = levels.filter((l) => l.id !== excludeId).sort((a, b) => a.data.level - b.data.level);
  const last = sorted.at(-1);
  return { level: (last?.data.level ?? 0) + 1, from: last ? last.data.pointRangeTo + 1 : 0 };
}

export function LevelsFactorsStep() {
  const levels = useRecords('levels');
  const jobTypeOptions = useJobTypeOptions();
  const sorted = [...levels].sort((a, b) => a.data.level - b.data.level);

  return (
    <div className="flex flex-col gap-6">
      <EntitySection
        entity="levels"
        title="Levels"
        singular="Level"
        description="Team members move up levels as they earn points. New levels are added after the last one."
        rows={sorted}
        defaults={(): LevelData => {
          const n = nextLevelStart(levels);
          return {
            level: n.level,
            name: `Level ${n.level}`,
            description: '',
            pointRangeFrom: n.from,
            pointRangeTo: n.from + 49,
            range: 50,
          };
        }}
        validate={uniqueName((d: LevelData) => d.name)}
        beforeSave={(d) => ({ ...d, pointRangeTo: d.pointRangeFrom + d.range - 1 })}
        columns={[
          { key: 'l', header: '#', render: (r) => r.data.level },
          { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
          { key: 'd', header: 'Description', render: (r) => r.data.description || '—' },
          { key: 'p', header: 'Points', render: (r) => `${r.data.pointRangeFrom} – ${r.data.pointRangeTo}` },
          { key: 'r', header: 'Range', render: (r) => r.data.range },
        ]}
        renderForm={({ recordId, ...p }) => (
          <EntityForm<LevelData> schema={levelSchema} {...p}>
            {(form) => {
              const from = form.watch('pointRangeFrom');
              const range = Number(form.watch('range')) || 0;
              const isLast = !recordId || sorted.at(-1)?.id === recordId;
              return (
                <>
                  {!isLast && !p.readOnly && (
                    <Alert tone="info">
                      Only the last level's points range can change, so ranges never overlap.
                    </Alert>
                  )}
                  <FormGrid>
                    <TextField name="name" label="Name" required maxLength={25} />
                    <TextField name="description" label="Internal description" maxLength={100} />
                  </FormGrid>
                  <FormGrid cols={3}>
                    <FormField label="Level starts">
                      <Input value={from} disabled />
                    </FormField>
                    <NumberField name="range" label="Points range" required min={1} disabled={!isLast} />
                    <FormField label="Level ends">
                      <Input value={range ? from + range - 1 : '—'} disabled />
                    </FormField>
                  </FormGrid>
                </>
              );
            }}
          </EntityForm>
        )}
      />

      <EntitySection
        entity="interactionFactors"
        title="Interaction factors"
        singular="Interaction factor"
        description="What managers rate when they log an interaction with a team member."
        defaults={(): InteractionFactorData => ({
          name: '',
          description: '',
          jobTypeIds: [],
          weightedTierId: '' as unknown as number,
        })}
        validate={uniqueName((d: InteractionFactorData) => d.name)}
        columns={[
          { key: 'n', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
          { key: 'd', header: 'Description', render: (r) => r.data.description || '—' },
          {
            key: 't',
            header: 'Level of importance',
            render: (r) => WEIGHTED_TIERS.find((t) => t.id === r.data.weightedTierId)?.name,
          },
          {
            key: 'j',
            header: 'Job types',
            render: (r) =>
              r.data.jobTypeIds.length
                ? r.data.jobTypeIds.map((id) => jobTypeOptions.find((o) => o.value === id)?.label).join(', ')
                : 'All',
          },
        ]}
        renderForm={({ recordId: _r, ...p }) => (
          <EntityForm<InteractionFactorData> schema={interactionFactorSchema} {...p}>
            <TextField name="name" label="Name" required maxLength={55} />
            <TextField name="description" label="Description" maxLength={155} />
            <MultiSelectField
              name="jobTypeIds"
              label="Job types"
              options={jobTypeOptions}
              placeholder="All job types"
            />
            <SelectField
              name="weightedTierId"
              label="Level of importance"
              required
              numeric
              options={tierOptions}
            />
          </EntityForm>
        )}
      />
    </div>
  );
}
