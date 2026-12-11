import type { EntityKey, StepId } from '../types';

export interface StepDef {
  id: StepId;
  /** Display number, matches docs/ONBOARDING.html (13 split into 13a–c). */
  number: string;
  title: string;
  description: string;
  /** Always required, whatever features are picked. */
  core: boolean;
  /** Hard prerequisites. */
  deps: StepId[];
  /** Prerequisites only when that step is part of the derived set. */
  conditionalDeps?: StepId[];
  /** Records the step needs (across its entities) before it can be completed. */
  minRecords?: number;
  /** Entities whose records belong to this step (used for locks and payloads). */
  entities: EntityKey[];
  /** Extra lock keys owned by the step (non-entity records). */
  lockKeys?: string[];
}

export const STEPS: StepDef[] = [
  {
    id: 'configurations',
    number: '1',
    title: 'Configurations',
    description: 'Time zone, date format, point rules, notification and digest times.',
    core: true,
    deps: [],
    entities: [],
    lockKeys: ['config:main'],
  },
  {
    id: 'locations',
    number: '2',
    title: 'Locations',
    description: 'The places your team works. Nearly every feature uses them.',
    core: true,
    deps: [],
    entities: ['locations'],
    minRecords: 1,
  },
  {
    id: 'jobTypes',
    number: '3',
    title: 'Job types',
    description: 'Positions used by skills, reports, competitions and announcements.',
    core: true,
    deps: [],
    entities: ['jobTypes'],
    minRecords: 1,
  },
  {
    id: 'roles',
    number: '4',
    title: 'Roles',
    description: 'Review the system provided roles and add custom roles with their permissions if needed.',
    core: true,
    deps: [],
    entities: ['roles'],
  },
  {
    id: 'profileQuestions',
    number: '5',
    title: 'Profile questions',
    description: 'Custom profile fields for team members.',
    core: false,
    deps: [],
    entities: ['profileQuestions'],
  },
  {
    id: 'skills',
    number: '6',
    title: 'Skills',
    description: 'Skill categories and skills, with photos, videos and quizzes.',
    core: false,
    deps: ['jobTypes'],
    entities: ['skillCategories', 'skills'],
  },
  {
    id: 'levelsFactors',
    number: '7',
    title: 'Levels & interaction factors',
    description: 'Review the seeded levels and interaction factors; add your own.',
    core: false,
    deps: [],
    entities: ['levels', 'interactionFactors'],
  },
  {
    id: 'certificateTypes',
    number: '8',
    title: 'Certificate types',
    description: 'Certificate types and the job types that need them.',
    core: false,
    deps: ['jobTypes'],
    entities: ['certificateTypes'],
  },
  {
    id: 'noteTaskTypes',
    number: '9',
    title: 'Note & task types',
    description: 'Review the seeded note and task types; add your own.',
    core: false,
    deps: [],
    entities: ['noteTypes', 'taskTypes'],
  },
  {
    id: 'dailyReports',
    number: '10',
    title: 'Daily report templates',
    description: 'Report templates with question groups, assigned to locations and job types.',
    core: false,
    deps: ['locations', 'jobTypes'],
    entities: ['reports'],
  },
  {
    id: 'feedback',
    number: '11',
    title: '360 feedback questions',
    description: 'Questions about managers and about locations.',
    core: false,
    deps: ['locations'],
    entities: ['feedbackQuestions'],
  },
  {
    id: 'competitions',
    number: '12a',
    title: 'Competitions',
    description: 'Optional: create competitions now.',
    core: false,
    deps: ['locations', 'jobTypes'],
    entities: ['competitions'],
  },
  {
    id: 'announcements',
    number: '12b',
    title: 'Announcements',
    description: 'Optional: create announcements now.',
    core: false,
    deps: ['locations', 'jobTypes'],
    entities: ['announcements'],
  },
  {
    id: 'automations',
    number: '12c',
    title: 'Automations',
    description: 'Optional: rule-based triggers.',
    core: false,
    deps: [],
    conditionalDeps: ['skills', 'levelsFactors', 'noteTaskTypes'],
    entities: ['automations'],
  },
];

export const STEP_BY_ID = Object.fromEntries(STEPS.map((s) => [s.id, s])) as Record<StepId, StepDef>;

export const CORE_STEP_IDS = STEPS.filter((s) => s.core).map((s) => s.id);

export const ENTITY_TO_STEP = Object.fromEntries(
  STEPS.flatMap((s) => s.entities.map((e) => [e, s.id])),
) as Record<EntityKey, StepId>;
