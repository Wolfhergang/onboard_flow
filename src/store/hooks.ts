import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { canEditStep, canViewStep, deriveSteps } from '@/domain/logic/derive';
import { isSeedId } from '@/domain/state';
import type { EntityKey, StepId } from '@/domain/types';
import { useOnboarding } from './onboarding';

export const useCurrentUser = () =>
  useOnboarding((s) => s.users.find((u) => u.id === s.currentUserId) ?? s.users[0]);

export const useIsAdmin = () => useCurrentUser().isAdmin;

export const useDerivedSteps = () => {
  const ids = useOnboarding(useShallow((s) => s.selectedFeatureIds));
  return deriveSteps(ids);
};

export const useUserById = () => {
  const users = useOnboarding((s) => s.users);
  return (id: string) => users.find((u) => u.id === id);
};

export function useStepAccess(stepId: StepId) {
  const s = useOnboarding();
  const user = useCurrentUser();
  return { canView: canViewStep(s, user, stepId), canEdit: canEditStep(s, user, stepId) };
}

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

/** Re-render every `ms` (for lock countdowns). */
export function useNow(ms = 15000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
