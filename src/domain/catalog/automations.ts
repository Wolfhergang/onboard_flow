// Mirrors OneTeam360-FE/src/constants/config/Automations.js and Notification api/utils/constants/enums.js.

export const EVENTS = [
  { code: 1, title: 'A Birthday', refiner: null },
  { code: 2, title: 'A User Levels Up', refiner: 'Select level' },
  { code: 3, title: 'A Competition Ends', refiner: 'Select winner' },
  { code: 4, title: 'A Work Anniversary', refiner: 'Select year' },
  { code: 5, title: 'A New User is Activated', refiner: null },
  { code: 6, title: 'A Task Changes', refiner: 'Select status', extraRefiner: 'Select type' },
  { code: 7, title: 'A New Note is Created', refiner: 'Select type' },
] as const;

export const ACTIONS = [
  { code: 1, title: 'Create a Task' },
  { code: 2, title: 'Send an Email' },
  { code: 3, title: 'Send an SMS' },
  { code: 4, title: 'Send a push notification' },
  { code: 5, title: 'Make an Announcement' },
  { code: 6, title: 'Assign Points' },
] as const;

export const RECIPIENT_TITLES: Record<number, string> = {
  1: 'Contextual User',
  2: 'All Active Users',
  3: 'A Custom Phone Number',
  4: 'All Active Users that Match Criteria',
  5: 'Specific Active Users',
  6: 'A Custom Email Address',
};

/** Recipients allowed per action code. */
export const RECIPIENTS_BY_ACTION: Record<number, number[]> = {
  1: [1, 2, 4, 5],
  2: [1, 2, 6, 4, 5],
  3: [1, 2, 3, 4, 5],
  4: [1, 2, 4, 5],
  5: [2, 4, 5],
  6: [1],
};

export const COMPETITION_REFINERS = [
  { value: '1', label: 'All Winners' },
  { value: '2', label: '1st Winner' },
  { value: '3', label: '2nd Winner' },
  { value: '4', label: '3rd Winner' },
];

export const ANNIVERSARY_REFINERS = [
  { value: '1', label: 'First Year' },
  { value: '2', label: 'Second Year' },
  { value: '3', label: 'Third Year' },
  { value: '4', label: 'Fourth Year' },
  { value: '5', label: 'Enter Year' },
];

export const TASK_STATUS_REFINERS = [
  { value: '1', label: 'Completed' },
  { value: '2', label: 'Edited' },
  { value: '3', label: 'Created' },
];

export const DUE_UNITS = [
  { value: 1, label: 'Day(s)' },
  { value: 2, label: 'Week(s)' },
  { value: 3, label: 'Month(s)' },
];

export const CONTEXTUAL_USER: Record<number, string> = {
  1: 'has a Birthday',
  2: 'leveled Up',
  4: 'is celebrating a work anniversary',
  5: 'was activated',
  6: 'triggered the change',
  7: 'received the note',
};
