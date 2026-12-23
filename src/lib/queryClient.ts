import { QueryClient } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { isUnauthorized } from '@/api/ot360';

/**
 * React Query client for the OneTeam360 catalogs (countries, states, cities, time zones).
 *
 * The catalogs almost never change, so they stay fresh for a day and are kept in localStorage for a
 * week: reloading the page or reopening a form shows them straight away without a request.
 */
const HOUR = 60 * 60 * 1000;
export const CATALOG_STALE_TIME = 24 * HOUR;
export const CATALOG_MAX_AGE = 7 * 24 * HOUR;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: CATALOG_STALE_TIME,
      // Must be at least the persister's maxAge, or entries are dropped before they are saved.
      gcTime: CATALOG_MAX_AGE,
      refetchOnWindowFocus: false,
      retry: (failures, error) => !isUnauthorized(error) && failures < 2,
    },
  },
});

export const queryPersister = createSyncStoragePersister({
  storage: typeof window === 'undefined' ? undefined : window.localStorage,
  key: 'ot360-onboarder-catalogs',
});

/** Changing the API base (e.g. staging → production) throws away catalogs cached from the old one. */
export const queryCacheBuster = `v1:${import.meta.env.VITE_OT360_API_URL ?? ''}`;
