import { useQuery, type QueryClient } from '@tanstack/react-query';
import { tokenTenantId } from '@/api/auth';
import {
  getImpactMultipliers,
  getPendingInteractionPeriods,
  getPermissionCatalog,
  getProfileQuestionOptionLimits,
  getQuestionTypes,
  getSkillQuizOptionLimits,
  getWeightedTiers,
  type NamedItem,
  type OptionLimits,
  type PendingInteractionPeriod,
  type PermissionCatalog,
} from '@/api/catalogs';
import { getCities, getCountries, getStates, type GeoItem } from '@/api/geo';
import { isUnauthorized } from '@/api/ot360';
import { getTimeZones, type TimeZone } from '@/api/timezones';
import type { QuestionType } from '@/domain/seed/types';
import { useOnboarding } from './onboarding';

/**
 * OneTeam360 catalogs, loaded with the session token and cached by React Query (see
 * `src/lib/queryClient.ts`). Catalogs read from the account's own database are keyed by its
 * tenant id, so signing in to another account never shows the previous account's lists.
 * A 401 signs the admin out.
 */

export interface CatalogState<T> {
  data?: T;
  loading: boolean;
  error?: string;
}

export interface CatalogList<T> {
  items: T[];
  loading: boolean;
  error?: string;
}

export type GeoList = CatalogList<GeoItem>;

export const catalogKeys = {
  countries: ['catalog', 'countries'] as const,
  states: (countryId: number) => ['catalog', 'states', countryId] as const,
  cities: (stateId: number) => ['catalog', 'cities', stateId] as const,
  timeZones: ['catalog', 'time-zones'] as const,
  weightedTiers: ['catalog', 'weighted-tiers'] as const,
  impactMultipliers: ['catalog', 'impact-multipliers'] as const,
  pendingInteractionPeriods: ['catalog', 'pending-interaction-periods'] as const,
  profileQuestionOptionLimits: ['catalog', 'profile-question-option-limits'] as const,
  skillQuizOptionLimits: ['catalog', 'skill-quiz-option-limits'] as const,
  questionTypes: (tenantId?: number) => ['catalog', 'tenant', tenantId ?? 0, 'question-types'] as const,
  permissions: (tenantId?: number) => ['catalog', 'tenant', tenantId ?? 0, 'permissions'] as const,
};

/** Runs a catalog request with the current token; signs out on 401. */
async function withToken<T>(load: (token: string) => Promise<T>): Promise<T> {
  const { token, logout } = useOnboarding.getState();
  if (!token) throw new Error('Not signed in.');
  try {
    return await load(token);
  } catch (e) {
    if (isUnauthorized(e)) logout();
    throw e;
  }
}

function useCatalog<T>(
  key: readonly unknown[],
  load: (token: string) => Promise<T>,
  enabled = true,
): CatalogState<T> {
  const signedIn = useOnboarding((s) => Boolean(s.token));
  const q = useQuery({ queryKey: key, queryFn: () => withToken(load), enabled: enabled && signedIn });
  if (!enabled) return { loading: false };
  return {
    data: q.data,
    loading: q.isPending && q.fetchStatus !== 'idle',
    error: q.error ? q.error.message : undefined,
  };
}

function useCatalogList<T>(key: readonly unknown[], load: (token: string) => Promise<T[]>, enabled = true) {
  const { data, ...rest } = useCatalog(key, load, enabled);
  return { items: data ?? [], ...rest } satisfies CatalogList<T>;
}

const useTenantId = () => useOnboarding((s) => tokenTenantId(s.token));

const toId = (v: unknown) => {
  const n = v === '' || v == null ? NaN : Number(v);
  return n > 0 ? n : undefined;
};

/** "Couldn't load the list: …" hint for a select whose catalog failed. */
export const catalogHint = (c: { error?: string }) =>
  c.error ? `Couldn't load the list: ${c.error}` : undefined;

// ── Places and time zones ────────────────────────────────────────────────────

export const useCountries = (): GeoList => useCatalogList(catalogKeys.countries, getCountries);

/** States of a country; empty until a country is picked. */
export function useStates(countryId: unknown): GeoList {
  const id = toId(countryId);
  return useCatalogList(catalogKeys.states(id ?? 0), (t) => getStates(id!, t), id !== undefined);
}

/** Cities of a state; empty until a state is picked. */
export function useCities(stateId: unknown): GeoList {
  const id = toId(stateId);
  return useCatalogList(catalogKeys.cities(id ?? 0), (t) => getCities(id!, t), id !== undefined);
}

export const useTimeZones = (): CatalogList<TimeZone> => useCatalogList(catalogKeys.timeZones, getTimeZones);

// ── Master catalogs ──────────────────────────────────────────────────────────

export const useWeightedTiers = (): CatalogList<NamedItem> =>
  useCatalogList(catalogKeys.weightedTiers, getWeightedTiers);

export const useImpactMultipliers = (): CatalogList<NamedItem> =>
  useCatalogList(catalogKeys.impactMultipliers, getImpactMultipliers);

export const usePendingInteractionPeriods = (): CatalogList<PendingInteractionPeriod> =>
  useCatalogList(catalogKeys.pendingInteractionPeriods, getPendingInteractionPeriods);

export const useProfileQuestionOptionLimits = (): CatalogState<OptionLimits> =>
  useCatalog(catalogKeys.profileQuestionOptionLimits, getProfileQuestionOptionLimits);

export const useSkillQuizOptionLimits = (): CatalogState<OptionLimits> =>
  useCatalog(catalogKeys.skillQuizOptionLimits, getSkillQuizOptionLimits);

export function useQuestionTypes(): CatalogList<QuestionType> {
  const tenantId = useTenantId();
  return useCatalogList(catalogKeys.questionTypes(tenantId), getQuestionTypes);
}

export function usePermissionCatalog(): CatalogState<PermissionCatalog> {
  const tenantId = useTenantId();
  return useCatalog(catalogKeys.permissions(tenantId), getPermissionCatalog);
}

/**
 * Loads every catalog that doesn't depend on a selection, so each step opens with its lists ready.
 * Cached catalogs aren't requested again.
 */
export function prefetchCatalogs(client: QueryClient) {
  const tenantId = tokenTenantId(useOnboarding.getState().token);
  const all: [readonly unknown[], (token: string) => Promise<unknown>][] = [
    [catalogKeys.countries, getCountries],
    [catalogKeys.timeZones, getTimeZones],
    [catalogKeys.weightedTiers, getWeightedTiers],
    [catalogKeys.impactMultipliers, getImpactMultipliers],
    [catalogKeys.pendingInteractionPeriods, getPendingInteractionPeriods],
    [catalogKeys.profileQuestionOptionLimits, getProfileQuestionOptionLimits],
    [catalogKeys.skillQuizOptionLimits, getSkillQuizOptionLimits],
    [catalogKeys.questionTypes(tenantId), getQuestionTypes],
    [catalogKeys.permissions(tenantId), getPermissionCatalog],
  ];
  for (const [queryKey, load] of all) void client.prefetchQuery({ queryKey, queryFn: () => withToken(load) });
}
