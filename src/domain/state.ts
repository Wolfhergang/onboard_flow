import { STEPS } from './catalog/steps';
import {
  SEED_INTERACTION_FACTORS,
  SEED_LEVELS,
  SEED_NOTE_TYPES,
  SEED_ROLES,
} from './seed/generated';
import { DEFAULT_ACCOUNT_CONFIG, SEED_TASK_TYPES } from './seed/static';
import type { Lock, RecordsState, Rec, StepId, StepState, User } from './types';

export interface OnboardingData {
  users: User[];
  currentUserId: string;
  selectedFeatureIds: number[];
  /** Set when the admin confirms the feature selection; until then the admin only sees the features form. */
  featuresConfirmedAt?: string;
  stepState: Record<StepId, StepState>;
  records: RecordsState;
  config: Record<string, string>;
  /** Config is a single record; it is "saved" once the first time someone saves step 1. */
  configUpdatedBy?: string;
  locks: Record<string, Lock>;
}

export const SEED_TIMESTAMP = '2026-12-07T00:00:00.000Z';
export const ADMIN_USER_ID = 'user-admin';
/** Mock auxiliary collaborator, assigned only to the steps in AUX_USER_STEPS. */
export const AUX_USER_ID = 'user-aux';
/** Fixed random-looking platform ids for the seeded mock users (keeps logs stable across resets). */
export const ADMIN_PLATFORM_ID = 48213;
export const AUX_PLATFORM_ID = 73950;
/** Random 5-digit platform id for users added during onboarding. */
export const randomPlatformId = () => 10000 + Math.floor(Math.random() * 90000);
export const AUX_USER_STEPS: StepId[] = ['locations', 'jobTypes'];

export const auxUser = (): User => ({
  id: AUX_USER_ID,
  platformId: AUX_PLATFORM_ID,
  firstName: 'Sam',
  lastName: 'Patel',
  email: 'aux@example.com',
  roleId: seedId('role', 2),
  isAdmin: false,
  createdAt: SEED_TIMESTAMP,
});

/** Seed ids keep the platform's numeric id so payloads can reference them. */
export const seedId = (entity: string, id: number) => `seed-${entity}-${id}`;
export const isSeedId = (id: string) => id.startsWith('seed-');
/** Platform id for a reference: seeded records -> numeric id, onboarding records -> temp id. */
export const refId = (id: string): number | string => {
  const m = /^seed-[A-Za-z]+-(\d+)$/.exec(id);
  return m ? Number(m[1]) : id;
};

const seedRec = <T>(entity: string, id: number, data: T): Rec<T> => ({
  id: seedId(entity, id),
  origin: 'seed',
  createdBy: 'system',
  createdAt: SEED_TIMESTAMP,
  data,
});

export function createInitialData(): OnboardingData {
  const adminRoleId = seedId('role', 1);
  return {
    users: [
      {
        id: ADMIN_USER_ID,
        platformId: ADMIN_PLATFORM_ID,
        firstName: 'Jordan',
        lastName: 'Rivera',
        email: 'admin@example.com',
        roleId: adminRoleId,
        isAdmin: true,
        createdAt: SEED_TIMESTAMP,
      },
      auxUser(),
    ],
    currentUserId: ADMIN_USER_ID,
    selectedFeatureIds: [],
    featuresConfirmedAt: undefined,
    stepState: Object.fromEntries(
      STEPS.map((s) => [s.id, { assignees: AUX_USER_STEPS.includes(s.id) ? [AUX_USER_ID] : [] }]),
    ) as unknown as Record<
      StepId,
      StepState
    >,
    records: {
      locations: [],
      jobTypes: [],
      roles: SEED_ROLES.map((r) =>
        seedRec('role', r.id, {
          name: r.name,
          description: r.description,
          dashboard: r.dashboard,
          trackPendingInteractions: r.trackPendingInteractions,
          permissionIds: r.permissionIds,
        }),
      ),
      profileQuestions: [],
      skillCategories: [],
      skills: [],
      levels: SEED_LEVELS.map((l) =>
        seedRec('level', l.id, {
          level: l.level,
          name: l.name,
          description: l.description,
          pointRangeFrom: l.pointRangeFrom,
          pointRangeTo: l.pointRangeTo,
          range: l.range,
        }),
      ),
      interactionFactors: SEED_INTERACTION_FACTORS.map((f) =>
        seedRec('interactionFactor', f.id, {
          name: f.name,
          description: f.description,
          jobTypeIds: [],
          weightedTierId: f.weightedTierId,
        }),
      ),
      certificateTypes: [],
      noteTypes: SEED_NOTE_TYPES.map(({ id, ...data }) => seedRec('noteType', id, data)),
      taskTypes: SEED_TASK_TYPES.map((t) => seedRec('taskType', t.id, { name: t.name, description: t.description })),
      reports: [],
      feedbackQuestions: [],
      competitions: [],
      announcements: [],
      automations: [],
    },
    config: { ...DEFAULT_ACCOUNT_CONFIG },
    locks: {},
  };
}

export const userName = (u: User | undefined) => (u ? `${u.firstName} ${u.lastName}` : 'Unknown user');
