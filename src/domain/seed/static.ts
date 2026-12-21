// Global (master DB) data and other static lookups the tenant seed relies on.

/** Microservices/Database/updates/weighted_tier/master.sql (final values). */
export const WEIGHTED_TIERS = [
  { id: 1, name: 'Extremely Important', score: 50 },
  { id: 2, name: 'Very Important', score: 40 },
  { id: 3, name: 'Important', score: 20 },
  { id: 4, name: 'Slightly Important', score: 10 },
  { id: 5, name: 'Not Important', score: 0 },
] as const;

/** Microservices/Database/scripts/1.1. masterdb_default.sql. Ids 4–5 are system-only. */
export const IMPACT_MULTIPLIERS = [
  { id: 1, name: 'Positive', value: 1 },
  { id: 2, name: 'Neutral', value: 0 },
  { id: 3, name: 'Negative', value: -1 },
] as const;

/** seed/task_type.sql */
export const SEED_TASK_TYPES = [
  { id: 1, name: 'Add Certificate', description: 'Add Certificate' },
  { id: 2, name: 'Review Certificate', description: 'Review Certificate' },
  { id: 3, name: 'Skill Review', description: 'Skill Review' },
];

/** time_zone table (Payment service). */
export const TIME_ZONES = [
  { value: 'UTC', label: 'Universal Time (UTC)' },
  { value: 'America/Los_Angeles', label: 'Pacific Standard Time (UTC-8)' },
  { value: 'America/New_York', label: 'Eastern Standard Time (UTC-5)' },
  { value: 'America/Chicago', label: 'Central Standard Time (UTC-6)' },
  { value: 'America/Denver', label: 'Mountain Standard Time (UTC-7)' },
  { value: 'America/Anchorage', label: 'Alaska Standard Time (UTC-9)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii-Aleutian Standard Time (UTC-10)' },
];

/** admin_settings */
export const ADMIN_SETTINGS = {
  dynamicQuestionOptionMin: 2,
  dynamicQuestionOptionMax: 6,
  skillQuestionOptionMin: 2,
  skillQuestionOptionMax: 4,
};

/** Small mock of the country/state/city lookup tables. */
export const GEO = [
  {
    id: 1,
    name: 'United States',
    states: [
      {
        id: 11,
        name: 'California',
        cities: [
          { id: 111, name: 'Los Angeles' },
          { id: 112, name: 'San Diego' },
          { id: 113, name: 'San Francisco' },
        ],
      },
      {
        id: 12,
        name: 'Texas',
        cities: [
          { id: 121, name: 'Austin' },
          { id: 122, name: 'Dallas' },
          { id: 123, name: 'Houston' },
        ],
      },
      {
        id: 13,
        name: 'New York',
        cities: [
          { id: 131, name: 'New York City' },
          { id: 132, name: 'Buffalo' },
        ],
      },
      {
        id: 14,
        name: 'Florida',
        cities: [
          { id: 141, name: 'Miami' },
          { id: 142, name: 'Orlando' },
        ],
      },
    ],
  },
  {
    id: 2,
    name: 'Mexico',
    states: [
      {
        id: 21,
        name: 'Jalisco',
        cities: [
          { id: 211, name: 'Guadalajara' },
          { id: 212, name: 'Puerto Vallarta' },
        ],
      },
      { id: 22, name: 'Nuevo León', cities: [{ id: 221, name: 'Monterrey' }] },
      { id: 23, name: 'Ciudad de México', cities: [{ id: 231, name: 'Ciudad de México' }] },
    ],
  },
  {
    id: 3,
    name: 'Canada',
    states: [
      {
        id: 31,
        name: 'Ontario',
        cities: [
          { id: 311, name: 'Toronto' },
          { id: 312, name: 'Ottawa' },
        ],
      },
      { id: 32, name: 'British Columbia', cities: [{ id: 321, name: 'Vancouver' }] },
    ],
  },
];

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const DATE_FORMATS = ['DD/MM/YYYY', 'DD/MM/YY', 'MM/DD/YYYY', 'MM/DD/YY'];

export const EXTRA_POINT_THRESHOLDS = [
  'Best - 100',
  'Better - 80',
  'Very Good - 60',
  'Good - 40',
  'Poor - 20',
];

export const PENDING_INTERACTION_PERIODS = [1, 3, 7, 14, 30];

/**
 * account_configuration_detail defaults created by CustomerController.add (Payment service).
 * `time_zone` default in code is 'UTC – 08:00 Pacific Time', which is the name of time_zone id 1
 * (displayed as Universal Time). We store the id-1 value directly.
 */
export const DEFAULT_ACCOUNT_CONFIG: Record<string, string> = {
  time_zone: 'UTC',
  date_time_format: 'MM/DD/YYYY HH:mm A',
  date_format: 'MM/DD/YYYY',
  training_master_photos_count: '10',
  training_master_video_count: '10',
  points_for_positive_performance: '1',
  cron_points_calculation: '20:00',
  cron_announcement_on: 'Monday',
  deduct_points_for_negative_performance: 'No',
  deduct_points: '1',
  threshold_score_for_points_calculation: 'Good - 40',
  additional_points_for_points_calculation: '0',
  cron_task_overDue: '09:00',
  cron_certificate_expire: '09:00',
  cron_competiton_completion: '09:00',
  cron_points_notification: '20:30',
  cron_report_submission: '20:00',
  cron_certificate_report_submission: '20:00',
  cron_announcement: '09:00',
  automated_task_due_date_days: '5',
  notification_mail_all_users: '0',
  cron_checkin: '12:00',
  checkin_points_calculation: '1',
  expire_certificate_days_limit: '30',
  allow_multiple_checkin: '1',
  note_notification_roles: '',
  cron_360feedback_report_submission: '22:00',
  receive_360feedback_report_on: 'Monday',
  pending_interaction_period_days: '1',
};
