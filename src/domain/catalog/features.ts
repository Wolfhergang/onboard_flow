import type { StepId } from '../types';

export interface Feature {
  /** Row number in docs/FEATURES.md */
  id: number;
  name: string;
  description: string;
  /** Optional steps this feature adds on top of the always-required core steps. */
  steps: StepId[];
}

export interface FeatureGroup {
  id: number;
  name: string;
  description: string;
  features: Feature[];
}

/**
 * Groups from docs/FEATURE_GROUPS.md, limited to the features offered in the picker.
 * Excluded: #1 (auth, always on), #9 #23 #27 (feature-flagged), #21 Report cards, #26 Automations and
 * #30 When I Work (out of scope), #32–#35 (no route / billing / API / bug reports) and #36–#41 (super-admin).
 */
export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 8,
    name: 'Account & Configuration',
    description: 'Company-wide settings and account configuration.',
    features: [
      { id: 31, name: 'Company account & configuration', description: 'Company-wide settings.', steps: [] },
    ],
  },
  {
    id: 1,
    name: 'Identity & Access',
    description: 'Who can sign in, and what they are allowed to do once signed in.',
    features: [
      { id: 28, name: 'Roles & permissions', description: 'Roles and what each role can do.', steps: [] },
    ],
  },
  {
    id: 2,
    name: 'Workforce Management',
    description: 'The people records the rest of the product is built on.',
    features: [
      {
        id: 2,
        name: 'Team directory',
        description: 'Add, edit, activate and reinvite team members.',
        steps: [],
      },
      {
        id: 3,
        name: 'Employee profile',
        description: 'Tasks, notes, certificates, assessments and points per person.',
        steps: [],
      },
      {
        id: 4,
        name: 'Profile details',
        description: 'Custom profile fields defined by your company.',
        steps: ['profileQuestions'],
      },
      {
        id: 29,
        name: 'System management',
        description: 'Job types, locations and other lookup lists.',
        steps: [],
      },
    ],
  },
  {
    id: 5,
    name: 'Operations & Daily Work',
    description: 'Day-to-day running of a location.',
    features: [
      { id: 12, name: 'Tasks', description: 'Create, assign and complete tasks.', steps: ['noteTaskTypes'] },
      {
        id: 18,
        name: 'Daily reports',
        description: 'Report templates submitted by team members.',
        steps: ['dailyReports'],
      },
      { id: 22, name: 'Check-in / check-out', description: 'Team member check-in and check-out.', steps: [] },
    ],
  },
  {
    id: 7,
    name: 'Communication',
    description: 'Getting information to people.',
    features: [
      {
        id: 24,
        name: 'Announcements',
        description: 'Announcements targeted by location, job type and person.',
        steps: ['announcements'],
      },
      { id: 25, name: 'Notifications', description: 'In-app, push, email and SMS notifications.', steps: [] },
    ],
  },
  {
    id: 3,
    name: 'Skills & Learning',
    description: 'Defining skills, assessing people against them, and tracking certifications.',
    features: [
      {
        id: 5,
        name: 'Skill assessments',
        description: 'Assess team members on skills, with retests and references.',
        steps: ['skills'],
      },
      {
        id: 6,
        name: 'Multi-skill assessments',
        description: 'Assess several people on several skills at once.',
        steps: ['skills'],
      },
      { id: 7, name: 'Skill quizzes', description: 'Quiz questions attached to skills.', steps: ['skills'] },
      {
        id: 8,
        name: 'Skill reviews',
        description: 'Assign a skill review to a team member as a task.',
        steps: ['skills'],
      },
      {
        id: 10,
        name: 'Certificates',
        description: 'Certificate types, assignment, review and expiry.',
        steps: ['certificateTypes'],
      },
    ],
  },
  {
    id: 4,
    name: 'Performance & Engagement',
    description: 'Measuring, rewarding and motivating people.',
    features: [
      {
        id: 13,
        name: 'Notes',
        description: 'Public and private notes on team members.',
        steps: ['noteTaskTypes'],
      },
      {
        id: 14,
        name: 'Interactions & points',
        description: 'Rate interactions and track points.',
        steps: ['levelsFactors'],
      },
      {
        id: 15,
        name: 'Levels',
        description: 'Levels team members progress through with points.',
        steps: ['levelsFactors'],
      },
      {
        id: 16,
        name: 'Competitions',
        description: 'Competitions by location and job type.',
        steps: ['levelsFactors', 'competitions'],
      },
      {
        id: 20,
        name: '360 feedback',
        description: 'Feedback about managers and locations.',
        steps: ['feedback'],
      },
    ],
  },
  {
    id: 6,
    name: 'Reporting & Analytics',
    description: 'Read-only views and digests built on top of the other groups.',
    features: [
      {
        id: 17,
        name: 'Dashboards',
        description: 'Employee and manager dashboards, statistics.',
        steps: ['levelsFactors'],
      },
      {
        id: 19,
        name: 'Skill assessment report',
        description: 'Assessment report list and export.',
        steps: ['skills'],
      },
      {
        id: 11,
        name: 'Certificate report',
        description: 'Certificate report, export and monthly digest.',
        steps: ['certificateTypes'],
      },
    ],
  },
];

export const ALL_FEATURES: Feature[] = FEATURE_GROUPS.flatMap((g) => g.features);

export const featureById = (id: number) => ALL_FEATURES.find((f) => f.id === id);
