import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { featureById } from '@/domain/catalog/features';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { canCompleteStep, deriveSteps, droppedSteps } from '@/domain/logic/derive';
import * as L from '@/domain/logic/locks';
import { buildStepRequests } from '@/domain/payloads';
import {
  ADMIN_PLATFORM_ID,
  ADMIN_USER_ID,
  AUX_PLATFORM_ID,
  AUX_USER_ID,
  AUX_USER_STEPS,
  auxUser,
  createInitialData,
  randomPlatformId,
  userName,
  type OnboardingData,
} from '@/domain/state';
import type { EntityDataMap, EntityKey, StepId, User } from '@/domain/types';

export type Result = { ok: true } | { ok: false; error: string };

export interface OnboardingActions {
  /** Mock login: any credentials sign in as the primary admin. */
  login: (username: string) => void;
  logout: () => void;
  /** Confirms the feature selection (needs at least one feature) and logs it. */
  confirmFeatures: () => Result;
  setCurrentUser: (id: string) => void;
  resetDemo: () => void;
  setSelection: (featureIds: number[]) => Result;
  addCollaborator: (u: Pick<User, 'firstName' | 'lastName' | 'email' | 'roleId'>) => Result;
  setAssignees: (stepId: StepId, userIds: string[]) => void;
  addRecord: <K extends EntityKey>(entity: K, data: EntityDataMap[K]) => string;
  updateRecord: <K extends EntityKey>(entity: K, id: string, data: EntityDataMap[K]) => Result;
  /** Bulk update without lock checks (used for reordering). */
  patchRecords: <K extends EntityKey>(entity: K, patches: { id: string; data: Partial<EntityDataMap[K]> }[]) => void;
  saveConfig: (values: Record<string, string>) => Result;
  acquireLock: (key: string) => L.LockResult;
  touchLock: (key: string) => void;
  releaseLock: (key: string) => void;
  forceReleaseLock: (key: string) => void;
  sweepLocks: () => void;
  completeStep: (stepId: StepId) => Result;
}

export type OnboardingStore = OnboardingData & OnboardingActions & { authenticated: boolean };

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const nowIso = () => new Date().toISOString();

export const useOnboarding = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...createInitialData(),
      authenticated: false,

      login: (username) => {
        console.log('[onboarding] login', { username, as: ADMIN_USER_ID });
        set({ authenticated: true, currentUserId: ADMIN_USER_ID });
      },

      logout: () => set({ authenticated: false }),

      confirmFeatures: () => {
        const s = get();
        if (!s.selectedFeatureIds.length) return { ok: false, error: 'Pick at least one feature first.' };
        const confirmedAt = nowIso();
        set({ featuresConfirmedAt: confirmedAt });
        console.log('[onboarding] features confirmed', {
          confirmedBy: s.currentUserId,
          at: confirmedAt,
          features: s.selectedFeatureIds.map((id) => ({ id, name: featureById(id)?.name })),
          steps: deriveSteps(s.selectedFeatureIds).map((id) => ({ id, number: STEP_BY_ID[id].number, title: STEP_BY_ID[id].title })),
        });
        return { ok: true };
      },

      setCurrentUser: (id) => set({ currentUserId: id }),

      resetDemo: () => set({ ...createInitialData() }),

      setSelection: (featureIds) => {
        const s = get();
        const dropped = droppedSteps(s.selectedFeatureIds, featureIds);
        const completed = dropped.filter((d) => s.stepState[d].completedAt);
        if (completed.length)
          return {
            ok: false,
            error: `Can't drop completed step(s): ${completed.map((c) => STEP_BY_ID[c].title).join(', ')}.`,
          };
        // Dropped steps lose their onboarding data, assignments and locks.
        const records = { ...s.records };
        const stepState = { ...s.stepState };
        let locks = s.locks;
        for (const d of dropped) {
          const def = STEP_BY_ID[d];
          for (const e of def.entities) {
            (records as Record<string, unknown[]>)[e] = records[e].filter((r) => r.origin === 'seed');
            locks = Object.fromEntries(Object.entries(locks).filter(([k]) => !k.startsWith(`${e}:`)));
          }
          stepState[d] = { assignees: [] };
        }
        set({ selectedFeatureIds: [...featureIds].sort((a, b) => a - b), records, stepState, locks });
        return { ok: true };
      },

      addCollaborator: (u) => {
        const email = u.email.trim().toLowerCase();
        if (get().users.some((x) => x.email.toLowerCase() === email))
          return { ok: false, error: 'A user with this email already exists.' };
        const user: User = { ...u, email, id: uid('user'), platformId: randomPlatformId(), isAdmin: false, createdAt: nowIso() };
        set((s) => ({ users: [...s.users, user] }));
        return { ok: true };
      },

      setAssignees: (stepId, userIds) =>
        set((s) => ({ stepState: { ...s.stepState, [stepId]: { ...s.stepState[stepId], assignees: userIds } } })),

      addRecord: (entity, data) => {
        const id = uid(entity);
        const s = get();
        const rec = { id, origin: 'onboarding' as const, createdBy: s.currentUserId, createdAt: nowIso(), data };
        set({ records: { ...s.records, [entity]: [...s.records[entity], rec] } });
        return id;
      },

      updateRecord: (entity, id, data) => {
        const s = get();
        const key = L.lockKey(entity, id);
        const lock = s.locks[key];
        if (!lock || lock.userId !== s.currentUserId || L.isExpired(lock))
          return { ok: false, error: 'Your edit lock expired or was released. Reopen the record and try again.' };
        const list = s.records[entity] as { id: string; origin: string }[];
        const target = list.find((r) => r.id === id);
        if (!target) return { ok: false, error: 'Record not found.' };
        if (target.origin === 'seed') return { ok: false, error: 'System records are read-only.' };
        set({
          records: {
            ...s.records,
            [entity]: s.records[entity].map((r) =>
              r.id === id ? { ...r, data, updatedBy: s.currentUserId, updatedAt: nowIso() } : r,
            ),
          },
        });
        return { ok: true };
      },

      patchRecords: (entity, patches) =>
        set((s) => ({
          records: {
            ...s.records,
            [entity]: s.records[entity].map((r) => {
              const p = patches.find((x) => x.id === r.id);
              return p ? { ...r, data: { ...r.data, ...p.data } } : r;
            }),
          },
        })),

      saveConfig: (values) => {
        const s = get();
        if (!L.holds(s.locks, 'config:main', s.currentUserId))
          return { ok: false, error: 'Your edit lock expired or was released. Cancel and try again.' };
        set({ config: { ...s.config, ...values }, configUpdatedBy: s.currentUserId });
        return { ok: true };
      },

      acquireLock: (key) => {
        const s = get();
        const res = L.acquire(s.locks, key, s.currentUserId);
        if (res.ok) set({ locks: res.locks });
        return res;
      },
      touchLock: (key) => {
        const s = get();
        // Throttle: activity only matters at minute scale, avoid a store write per keystroke.
        const cur = s.locks[key];
        if (cur && Date.now() - cur.lastActivity < 10_000) return;
        const next = L.touch(s.locks, key, s.currentUserId);
        if (next !== s.locks) set({ locks: next });
      },
      releaseLock: (key) => set((s) => ({ locks: L.release(s.locks, key, s.currentUserId) })),
      forceReleaseLock: (key) => {
        const s = get();
        const me = s.users.find((u) => u.id === s.currentUserId);
        if (!me?.isAdmin) return;
        set({ locks: L.release(s.locks, key, s.currentUserId, true) });
      },
      sweepLocks: () => {
        const s = get();
        const next = L.sweep(s.locks);
        if (next !== s.locks) set({ locks: next });
      },

      completeStep: (stepId) => {
        const s = get();
        const me = s.users.find((u) => u.id === s.currentUserId);
        const check = canCompleteStep(s, me, stepId);
        if (!check.ok) return { ok: false, error: check.reason };
        const completedAt = nowIso();
        set({ stepState: { ...s.stepState, [stepId]: { ...s.stepState[stepId], completedAt, completedBy: s.currentUserId } } });
        console.log('[onboarding] step completed', {
          stepId,
          completedBy: userName(me),
          completedById: me?.platformId,
          body: buildStepRequests(get(), stepId).map((r) => r.body),
        });
        return { ok: true };
      },
    }),
    {
      name: 'ot360-onboarder',
      version: 4,
      migrate: (persisted, version) => {
        const s = persisted as OnboardingData;
        // v2: add the mock auxiliary user, assigned to its steps.
        if (version < 2 && !s.users.some((u) => u.id === AUX_USER_ID)) {
          s.users = [...s.users, auxUser()];
          for (const id of AUX_USER_STEPS) {
            const st = s.stepState[id];
            if (st && !st.assignees.includes(AUX_USER_ID)) st.assignees = [...st.assignees, AUX_USER_ID];
          }
        }
        // v3: the Team members step (and its employee records) moved to the app.
        if (version < 3) {
          delete (s.stepState as Record<string, unknown>).teamMembers;
          delete (s.records as Record<string, unknown>).employees;
        }
        // v4: users get a mock platform id.
        if (version < 4) {
          const fixed: Record<string, number> = { [ADMIN_USER_ID]: ADMIN_PLATFORM_ID, [AUX_USER_ID]: AUX_PLATFORM_ID };
          s.users = s.users.map((u) => (u.platformId ? u : { ...u, platformId: fixed[u.id] ?? randomPlatformId() }));
        }
        return s;
      },
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => {
        const { authenticated, users, currentUserId, selectedFeatureIds, featuresConfirmedAt, stepState, records, config, configUpdatedBy, locks } = s;
        return { authenticated, users, currentUserId, selectedFeatureIds, featuresConfirmedAt, stepState, records, config, configUpdatedBy, locks };
      },
    },
  ),
);

/** Non-reactive accessor for tests and event handlers. */
export const onboardingState = () => useOnboarding.getState();

// Dev convenience: inspect/drive the store from the browser console.
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__onboarding = useOnboarding;
