import { useEffect } from 'react';
import { create } from 'zustand';
import { getCities, getCountries, getStates, type GeoItem } from '@/api/geo';
import { isUnauthorized } from '@/api/ot360';
import { useOnboarding } from './onboarding';

/**
 * Country / state / city lists for the location form. Fetched from the OneTeam360 API with the
 * session token and cached for the page's lifetime.
 */

type Entry =
  { status: 'loading' } | { status: 'ready'; items: GeoItem[] } | { status: 'error'; error: string };

const useGeoCache = create<Record<string, Entry>>(() => ({}));

type Level = 'countries' | 'states' | 'cities';

const keyOf = (level: Level, parentId?: number) => (level === 'countries' ? level : `${level}:${parentId}`);

function fetchItems(level: Level, token: string, parentId?: number) {
  if (level === 'countries') return getCountries(token);
  if (level === 'states') return getStates(parentId!, token);
  return getCities(parentId!, token);
}

/** Starts loading a list unless it is cached or already loading. A failed list is retried on the next mount. */
function ensure(level: Level, parentId?: number) {
  const key = keyOf(level, parentId);
  const cached = useGeoCache.getState()[key];
  if (cached && cached.status !== 'error') return;

  const { token, logout } = useOnboarding.getState();
  if (!token) {
    useGeoCache.setState({ [key]: { status: 'error', error: 'Not signed in.' } });
    return;
  }
  useGeoCache.setState({ [key]: { status: 'loading' } });
  fetchItems(level, token, parentId).then(
    (items) => useGeoCache.setState({ [key]: { status: 'ready', items } }),
    (e: unknown) => {
      useGeoCache.setState({
        [key]: { status: 'error', error: e instanceof Error ? e.message : String(e) },
      });
      if (isUnauthorized(e)) logout();
    },
  );
}

export interface GeoList {
  items: GeoItem[];
  loading: boolean;
  error?: string;
}

const EMPTY: GeoList = { items: [], loading: false };

/** One level of the catalog; `parentId` is the country (states) or state (cities) id. */
function useGeoList(level: Level, parentId?: number): GeoList {
  const needsParent = level !== 'countries';
  const enabled = !needsParent || (typeof parentId === 'number' && parentId > 0);
  const key = keyOf(level, parentId);
  const entry = useGeoCache((c) => c[key]);

  useEffect(() => {
    if (enabled) ensure(level, parentId);
  }, [enabled, level, parentId]);

  if (!enabled) return EMPTY;
  if (!entry || entry.status === 'loading') return { items: [], loading: true };
  if (entry.status === 'error') return { items: [], loading: false, error: entry.error };
  return { items: entry.items, loading: false };
}

const toId = (v: unknown) => (v === '' || v == null ? undefined : Number(v));

export const useCountries = () => useGeoList('countries');
export const useStates = (countryId: unknown) => useGeoList('states', toId(countryId));
export const useCities = (stateId: unknown) => useGeoList('cities', toId(stateId));
