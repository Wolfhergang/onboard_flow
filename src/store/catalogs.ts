import { useQuery } from '@tanstack/react-query';
import { getCities, getCountries, getStates, type GeoItem } from '@/api/geo';
import { isUnauthorized } from '@/api/ot360';
import { getTimeZones, type TimeZone } from '@/api/timezones';
import { useOnboarding } from './onboarding';

/**
 * OneTeam360 catalogs (countries, states, cities, time zones), loaded with the session token and
 * cached by React Query (see `src/lib/queryClient.ts`). A 401 signs the admin out.
 */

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

function useCatalog<T>(key: readonly unknown[], load: (token: string) => Promise<T[]>, enabled = true) {
  const signedIn = useOnboarding((s) => Boolean(s.token));
  const q = useQuery({ queryKey: key, queryFn: () => withToken(load), enabled: enabled && signedIn });
  if (!enabled) return { items: [] as T[], loading: false };
  return {
    items: q.data ?? [],
    loading: q.isPending && q.fetchStatus !== 'idle',
    error: q.error ? q.error.message : undefined,
  } satisfies CatalogList<T>;
}

const toId = (v: unknown) => {
  const n = v === '' || v == null ? NaN : Number(v);
  return n > 0 ? n : undefined;
};

export const useCountries = (): GeoList => useCatalog(catalogKeys.countries, getCountries);

/** States of a country; empty until a country is picked. */
export function useStates(countryId: unknown): GeoList {
  const id = toId(countryId);
  return useCatalog(catalogKeys.states(id ?? 0), (t) => getStates(id!, t), id !== undefined);
}

/** Cities of a state; empty until a state is picked. */
export function useCities(stateId: unknown): GeoList {
  const id = toId(stateId);
  return useCatalog(catalogKeys.cities(id ?? 0), (t) => getCities(id!, t), id !== undefined);
}

export const useTimeZones = (): CatalogList<TimeZone> => useCatalog(catalogKeys.timeZones, getTimeZones);
