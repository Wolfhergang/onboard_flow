export type StepId =
  | 'configurations'
  | 'locations'
  | 'jobTypes'
  | 'roles'
  | 'profileQuestions'
  | 'skills'
  | 'levelsFactors'
  | 'certificateTypes'
  | 'noteTaskTypes'
  | 'dailyReports'
  | 'feedback'
  | 'competitions'
  | 'announcements'
  | 'automations';

export type EntityKey =
  | 'locations'
  | 'jobTypes'
  | 'roles'
  | 'profileQuestions'
  | 'skillCategories'
  | 'skills'
  | 'levels'
  | 'interactionFactors'
  | 'certificateTypes'
  | 'noteTypes'
  | 'taskTypes'
  | 'reports'
  | 'feedbackQuestions'
  | 'competitions'
  | 'announcements'
  | 'automations';

export interface FileMeta {
  name: string;
  type: string;
  size: number;
}

export interface LocationData {
  name: string;
  parentLocationId: string;
  description: string;
  address1: string;
  address2: string;
  countryId: number;
  stateId: number;
  cityId: number;
  zip: string;
}

export interface JobTypeData {
  name: string;
  description: string;
  color: string;
}

export interface RoleData {
  name: string;
  description: string;
  dashboard: 'Manager' | 'Employee';
  trackPendingInteractions: boolean;
  permissionIds: number[];
}

export interface ProfileQuestionData {
  question: string;
  required: boolean;
  answerFormat: 'text' | 'multiple_choice';
  options: string[];
}

export interface SkillCategoryData {
  name: string;
  weightedTierId: number;
  description: string;
}

export interface PhotoRef {
  id: string;
  title: string;
  description: string;
  file: FileMeta | null;
}

export interface VideoRef {
  id: string;
  title: string;
  description: string;
  type: 'Add Link' | 'Upload Video';
  source: 'YouTube' | 'Vimeo' | 'Other' | '';
  link: string;
  file: FileMeta | null;
}

export interface QuizQuestion {
  id: string;
  question: string;
  isRequired: boolean;
  options: string[];
  /** index into options */
  correctAnswer: number;
  description: string;
}

export interface SkillData {
  name: string;
  categoryId: string;
  jobTypeIds: string[];
  description: string;
  explanation: FileMeta | null;
  photos: PhotoRef[];
  videos: VideoRef[];
  quiz: QuizQuestion[];
}

export interface LevelData {
  level: number;
  name: string;
  description: string;
  pointRangeFrom: number;
  pointRangeTo: number;
  range: number;
}

export interface InteractionFactorData {
  name: string;
  description: string;
  jobTypeIds: string[];
  weightedTierId: number;
}

export interface CertificateTypeData {
  name: string;
  jobTypeIds: string[];
  description: string;
  autoAssign: boolean;
}

export interface NoteTypeData {
  name: string;
  description: string;
  weightedTierId: number;
  impactMultiplierId: number;
  isDefault: boolean;
  sendNotification: boolean;
  notifyManagementUser: boolean;
  readAcknowledgement: boolean;
}

export interface TaskTypeData {
  name: string;
  description: string;
}

export interface ReportGroup {
  id: string;
  name: string;
  description: string;
}

export interface ReportQuestion {
  id: string;
  groupId: string | null;
  title: string;
  isRequired: boolean;
  isPredefined: boolean;
  questionTypeId: number;
  options: string[];
  entity: '' | 'employee' | 'task' | 'note';
  dynamicRemark: boolean;
  dynamicAllowMultiple: boolean;
}

export interface ReportData {
  name: string;
  locationIds: string[];
  jobTypeIds: string[];
  groups: ReportGroup[];
  questions: ReportQuestion[];
}

export interface FeedbackQuestionData {
  category: 'Manager' | 'Location';
  question: string;
  isRequired: boolean;
  locationIds: string[];
  sequence: number;
}

export interface CompetitionData {
  name: string;
  startDate: string;
  endDate: string;
  description: string;
  banner: FileMeta | null;
  locationIds: string[];
  jobTypeIds: string[];
  employeeIds: string[];
}

export interface AnnouncementData {
  name: string;
  description: string;
  emailNoti: boolean;
  pushNoti: boolean;
  smsNoti: boolean;
  startDate: string;
  endDate: string;
  locationIds: string[];
  jobTypeIds: string[];
  employeeIds: string[];
}

export interface AutomationData {
  name: string;
  eventCode: number;
  refiner1: string;
  refiner2: string;
  workAnniversaryYear: string;
  actionCode: number;
  /** For action 1: 1 = Task, 2 = Skill Review */
  taskKind: number;
  taskTitle: string;
  taskDescription: string;
  taskTypeId: string;
  taskIsGroup: boolean;
  taskIsPrivate: boolean;
  dueNumber: string;
  dueUnit: number;
  skillReviewTrainingId: string;
  skillReviewDescription: string;
  emailSubject: string;
  emailBody: string;
  smsText: string;
  pushTitle: string;
  pushText: string;
  announcementTitle: string;
  announcementText: string;
  announcementEmail: boolean;
  announcementPush: boolean;
  announcementSms: boolean;
  assignPointsQuantity: string;
  assignPointsReason: string;
  recipientCode: number;
  recipientEmail: string;
  recipientPhoneNumber: string;
  recipientSelectedUsers: string[];
  recipientLocationsJobTypes: { locationId: string; jobTypeId: string }[];
}

export interface EntityDataMap {
  locations: LocationData;
  jobTypes: JobTypeData;
  roles: RoleData;
  profileQuestions: ProfileQuestionData;
  skillCategories: SkillCategoryData;
  skills: SkillData;
  levels: LevelData;
  interactionFactors: InteractionFactorData;
  certificateTypes: CertificateTypeData;
  noteTypes: NoteTypeData;
  taskTypes: TaskTypeData;
  reports: ReportData;
  feedbackQuestions: FeedbackQuestionData;
  competitions: CompetitionData;
  announcements: AnnouncementData;
  automations: AutomationData;
}

export interface Rec<T> {
  id: string;
  /** seed = came with the tenant (read-only); onboarding = created in this app */
  origin: 'seed' | 'onboarding';
  createdBy: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt?: string;
  data: T;
}

export type RecordsState = { [K in EntityKey]: Rec<EntityDataMap[K]>[] };

export interface User {
  id: string;
  /** Mock platform user id (numeric, random-looking); sent as completedById in step logs. */
  platformId: number;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  /** The primary tenant admin: picks features, assigns steps, sees/edits everything. */
  isAdmin: boolean;
  createdAt: string;
}

export interface StepState {
  assignees: string[];
  completedAt?: string;
  completedBy?: string;
}

export interface Lock {
  userId: string;
  acquiredAt: number;
  lastActivity: number;
}

export type StepStatus = 'blocked' | 'available' | 'in_progress' | 'completed';
