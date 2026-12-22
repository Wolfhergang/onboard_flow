import { useShallow } from 'zustand/react/shallow';
import { deriveSteps } from '@/domain/logic/derive';
import { isSeedId } from '@/domain/state';
import type { EntityKey } from '@/domain/types';
import { useOnboarding } from './onboarding';

/** Signed in with a OneTeam360 session token. */
export const useIsSignedIn = () => useOnboarding((s) => s.authenticated && Boolean(s.token));

export const useCurrentUser = () =>
  useOnboarding((s) => s.users.find((u) => u.id === s.currentUserId) ?? s.users[0]);

export const useDerivedSteps = () => {
  const ids = useOnboarding(useShallow((s) => s.selectedFeatureIds));
  return deriveSteps(ids);
};

export function useRecords<K extends EntityKey>(entity: K) {
  return useOnboarding((s) => s.records[entity]);
}

/** Options for selects referencing another entity. */
export function useOptions(entity: EntityKey, label: (data: any) => string) {
  const list = useOnboarding((s) => s.records[entity]);
  return list.map((r) => ({ value: r.id, label: label(r.data) }));
}

export const useLocationOptions = () => useOptions('locations', (d) => d.name);
export const useJobTypeOptions = () => useOptions('jobTypes', (d) => d.name);
export const useRoleOptions = () => useOptions('roles', (d) => d.name);

/** Everyone that can be picked as a person: the platform users (team members are added later in the app). */
export function usePeopleOptions() {
  const users = useOnboarding((s) => s.users);
  return users.map((u) => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }));
}

export const canEditRecord = (stepEditable: boolean, recordId: string) => stepEditable && !isSeedId(recordId);
