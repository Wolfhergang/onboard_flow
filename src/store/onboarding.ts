import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { featureById } from '@/domain/catalog/features';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { canCompleteStep, deriveSteps, droppedSteps } from '@/domain/logic/derive';
import type { Session } from '@/api/auth';
import { sendUpsert, type UpsertResult } from '@/api/upsert';
import { buildUpsertPayload } from '@/domain/payloads';
import {
  ADMIN_PLATFORM_ID,
  ADMIN_USER_ID,
  createInitialData,
  randomPlatformId,
  type OnboardingData,
} from '@/domain/state';
import { DEFAULT_TIME_ZONE } from '@/domain/seed/static';
import type { EntityDataMap, EntityKey, StepId } from '@/domain/types';

export type Result = { ok: true } | { ok: false; error: string };
/** `sync` settles when the upsert of all stored onboarding data finishes. */
export type CompleteResult = { ok: true; sync: Promise<UpsertResult> } | { ok: false; error: string };

export interface OnboardingActions {
  /** Signs in as the primary admin, who takes the signed-in OneTeam360 user's name, email and id. */
  login: (session: Session) => void;
  logout: () => void;
  /** Confirms the feature selection (needs at least one feature) and logs it. */
  confirmFeatures: () => Result;
  resetDemo: () => void;
  setSelection: (featureIds: number[]) => Result;
  addRecord: <K extends EntityKey>(entity: K, data: EntityDataMap[K]) => string;
  updateRecord: <K extends EntityKey>(entity: K, id: string, data: EntityDataMap[K]) => Result;
  /** Bulk partial update (used for reordering). */
  patchRecords: <K extends EntityKey>(
    entity: K,
    patches: { id: string; data: Partial<EntityDataMap[K]> }[],
  ) => void;
  saveConfig: (values: Record<string, string>) => Result;
  /** Marks the step complete, then upserts every step's stored data to the backend. */
  completeStep: (stepId: StepId) => CompleteResult;
}

export type OnboardingStore = OnboardingData &
  OnboardingActions & {
    authenticated: boolean;
    /** OneTeam360 session token (Bearer), from v1/authentication/login. */
    token?: string;
  };

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const nowIso = () => new Date().toISOString();

export const useOnboarding = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...createInitialData(),
      authenticated: false,

      login: (session) => {
        const s = get();
        const users = s.users.map((u) => (u.id === ADMIN_USER_ID ? { ...u, ...session.user } : u));
        console.log('[onboarding] login', { as: ADMIN_USER_ID, platformId: session.user.platformId });
        set({ authenticated: true, token: session.token, currentUserId: ADMIN_USER_ID, users });
      },

      logout: () => set({ authenticated: false, token: undefined }),

      confirmFeatures: () => {
        const s = get();
        if (!s.selectedFeatureIds.length) return { ok: false, error: 'Pick at least one feature first.' };
        const confirmedAt = nowIso();
        set({ featuresConfirmedAt: confirmedAt });
        console.log('[onboarding] features confirmed', {
          confirmedBy: s.currentUserId,
          at: confirmedAt,
          features: s.selectedFeatureIds.map((id) => ({ id, name: featureById(id)?.name })),
          steps: deriveSteps(s.selectedFeatureIds).map((id) => ({
            id,
            number: STEP_BY_ID[id].number,
            title: STEP_BY_ID[id].title,
          })),
        });
        return { ok: true };
      },

      // Keeps the signed-in user (and the session).
      resetDemo: () => set((s) => ({ ...createInitialData(), users: s.users })),

      setSelection: (featureIds) => {
        const s = get();
        const dropped = droppedSteps(s.selectedFeatureIds, featureIds);
        const completed = dropped.filter((d) => s.stepState[d].completedAt);
        if (completed.length)
          return {
            ok: false,
            error: `Can't drop completed step(s): ${completed.map((c) => STEP_BY_ID[c].title).join(', ')}.`,
          };
        // Dropped steps lose their onboarding data.
        const records = { ...s.records };
        const stepState = { ...s.stepState };
        for (const d of dropped) {
          const def = STEP_BY_ID[d];
          for (const e of def.entities) {
            (records as Record<string, unknown[]>)[e] = records[e].filter((r) => r.origin === 'seed');
          }
          stepState[d] = {};
        }
        set({ selectedFeatureIds: [...featureIds].sort((a, b) => a - b), records, stepState });
        return { ok: true };
      },

      addRecord: (entity, data) => {
        const id = uid(entity);
        const s = get();
        const rec = {
          id,
          origin: 'onboarding' as const,
          createdBy: s.currentUserId,
          createdAt: nowIso(),
          data,
        };
        set({ records: { ...s.records, [entity]: [...s.records[entity], rec] } });
        return id;
      },

      updateRecord: (entity, id, data) => {
        const s = get();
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
        set({ config: { ...s.config, ...values }, configUpdatedBy: s.currentUserId });
        return { ok: true };
      },

      completeStep: (stepId) => {
        const s = get();
        const check = canCompleteStep(s, stepId);
        if (!check.ok) return { ok: false, error: check.reason };
        const completedAt = nowIso();
        set({
          stepState: {
            ...s.stepState,
            [stepId]: { ...s.stepState[stepId], completedAt, completedBy: s.currentUserId },
          },
        });
        // The endpoint upserts, so every completion resends all stored data (all steps, not just this one).
        return { ok: true, sync: sendUpsert(buildUpsertPayload(get(), stepId)) };
      },
    }),
    {
      name: 'ot360-onboarder',
      version: 11,
      migrate: (persisted, version) => {
        const s = persisted as OnboardingData;
        // v3: the Team members step (and its employee records) moved to the app.
        if (version < 3) {
          delete (s.stepState as Record<string, unknown>).teamMembers;
          delete (s.records as Record<string, unknown>).employees;
        }
        // v4: users get a mock platform id.
        if (version < 4) {
          const fixed: Record<string, number> = { [ADMIN_USER_ID]: ADMIN_PLATFORM_ID };
          s.users = s.users.map((u) =>
            u.platformId ? u : { ...u, platformId: fixed[u.id] ?? randomPlatformId() },
          );
        }
        // v5: step delegation was removed; drop assignees and act as the admin again.
        if (version < 5) {
          for (const st of Object.values(s.stepState) as Record<string, unknown>[]) delete st.assignees;
          s.currentUserId = ADMIN_USER_ID;
        }
        // v6: edit locks were removed.
        if (version < 6) delete (s as unknown as Record<string, unknown>).locks;
        // v7: automations are no longer configured in the app.
        if (version < 7) {
          delete (s.stepState as Record<string, unknown>).automations;
          delete (s.records as Record<string, unknown>).automations;
          s.selectedFeatureIds = s.selectedFeatureIds.filter((id) => id !== 26);
        }
        // v8: competitions and skill reviews (#16, #8) are no longer configured in the app.
        if (version < 8) {
          delete (s.stepState as Record<string, unknown>).competitions;
          delete (s.records as Record<string, unknown>).competitions;
          s.selectedFeatureIds = s.selectedFeatureIds.filter((id) => id !== 8 && id !== 16);
        }
        // v9: files are no longer handled in the app: skills lose their explanation file and
        // photo references, and uploaded videos are dropped (only video links remain).
        if (version < 9) {
          for (const r of s.records.skills) {
            const d = r.data as unknown as Record<string, unknown>;
            delete d.explanation;
            delete d.photos;
            d.videos = (d.videos as Record<string, unknown>[])
              .filter((v) => v.type !== 'Upload Video')
              .map(({ type: _t, file: _f, ...v }) => v);
          }
        }
        // v10: countries, states and cities come from the OneTeam360 catalogs. Ids picked from the old
        // local mock don't exist there, so they are cleared, and the Locations step is reopened so
        // the admin can pick them again.
        if (version < 10) {
          const blank = '' as unknown as number;
          let cleared = false;
          for (const r of s.records.locations) {
            if (r.origin !== 'onboarding') continue;
            r.data = { ...r.data, countryId: blank, stateId: blank, cityId: blank };
            cleared = true;
          }
          if (cleared && s.stepState.locations?.completedAt) s.stepState.locations = {};
        }
        // v11: time zones come from v1/payment/time-zone, whose id-1 value is
        // 'UTC – 08:00 Pacific Time', not the 'UTC' the local list used.
        if (version < 11 && s.config?.time_zone === 'UTC') {
          s.config = { ...s.config, time_zone: DEFAULT_TIME_ZONE };
        }
        return s;
      },
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => {
        const {
          authenticated,
          token,
          users,
          currentUserId,
          selectedFeatureIds,
          featuresConfirmedAt,
          stepState,
          records,
          config,
          configUpdatedBy,
        } = s;
        return {
          authenticated,
          token,
          users,
          currentUserId,
          selectedFeatureIds,
          featuresConfirmedAt,
          stepState,
          records,
          config,
          configUpdatedBy,
        };
      },
    },
  ),
);

/** Non-reactive accessor for tests and event handlers. */
export const onboardingState = () => useOnboarding.getState();

// Dev convenience: inspect/drive the store from the browser console.
if (import.meta.env.DEV && typeof window !== 'undefined')
  (window as unknown as Record<string, unknown>).__onboarding = useOnboarding;
