import type { ReactNode } from 'react';
import {
  catalogHint,
  useImpactMultipliers,
  usePendingInteractionPeriods,
  useQuestionTypes,
  useWeightedTiers,
} from '@/store/catalogs';
import { RadioField, SelectField } from './fields';

/** Form fields and table labels backed by the OneTeam360 catalogs (`src/store/catalogs.ts`). */

interface CatalogFieldProps {
  name: string;
  label?: ReactNode;
  required?: boolean;
  className?: string;
}

/** Select over a loaded catalog: disabled with "Loading…" until it arrives, error under the field if it fails. */
function CatalogSelect({
  list,
  options,
  ...p
}: CatalogFieldProps & {
  list: { loading: boolean; error?: string };
  options: { value: string | number; label: string }[];
}) {
  return (
    <SelectField
      {...p}
      numeric
      options={options}
      placeholder={list.loading ? 'Loading…' : undefined}
      disabled={!options.length}
      hint={catalogHint(list)}
    />
  );
}

export function WeightedTierField(p: CatalogFieldProps) {
  const tiers = useWeightedTiers();
  return (
    <CatalogSelect {...p} list={tiers} options={tiers.items.map((t) => ({ value: t.id, label: t.name }))} />
  );
}

export function ImpactMultiplierField(p: CatalogFieldProps) {
  const multipliers = useImpactMultipliers();
  return (
    <CatalogSelect
      {...p}
      list={multipliers}
      options={multipliers.items.map((m) => ({ value: m.id, label: m.name }))}
    />
  );
}

export function PendingInteractionPeriodField(p: CatalogFieldProps) {
  const periods = usePendingInteractionPeriods();
  return (
    <CatalogSelect
      {...p}
      list={periods}
      options={periods.items.map((d) => ({ value: d.value, label: d.label }))}
    />
  );
}

export function QuestionTypeField(p: CatalogFieldProps) {
  const types = useQuestionTypes();
  if (!types.items.length) {
    return (
      <SelectField
        {...p}
        options={[]}
        placeholder={types.loading ? 'Loading…' : undefined}
        disabled
        hint={catalogHint(types)}
      />
    );
  }
  return <RadioField {...p} options={types.items.map((t) => ({ value: t.id, label: t.title }))} />;
}

const nameOf = (items: { id: number; name: string }[], id: number) =>
  items.find((x) => x.id === id)?.name ?? '—';

export function WeightedTierName({ id }: { id: number }) {
  return <>{nameOf(useWeightedTiers().items, id)}</>;
}

export function ImpactMultiplierName({ id }: { id: number }) {
  return <>{nameOf(useImpactMultipliers().items, id)}</>;
}

export function QuestionTypeTitle({ id }: { id: number }) {
  return <>{useQuestionTypes().items.find((t) => t.id === id)?.title ?? '—'}</>;
}
