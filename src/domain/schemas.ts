/**
 * Validation per entity. Rule of thumb: the stricter of the platform's FE (Vuelidate) and BE (Joi)
 * rules wins — required if either side requires it, tightest length limits.
 */
import { z } from 'zod';
import { ADMIN_SETTINGS } from './seed/static';

const req = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Required')
    .min(min, `At least ${min} characters`)
    .max(max, `At most ${max} characters`);

/** Optional text: empty, or within limits. */
const opt = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((v) => v === '' || v.length >= min, `At least ${min} characters`)
    .refine((v) => v.length <= max, `At most ${max} characters`);

const reqId = z.string().min(1, 'Required');
const reqIds = z.array(z.string()).min(1, 'Select at least one');
const reqNum = (msg = 'Required') => z.number({ error: msg }).int();
const fileMeta = z.object({ name: z.string(), type: z.string(), size: z.number() }).nullable();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Required');
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm');

export const locationSchema = z.object({
  name: req(2, 55),
  parentLocationId: z.string(),
  description: opt(2, 155),
  address1: opt(2, 100),
  address2: opt(2, 100),
  countryId: reqNum(),
  stateId: reqNum(),
  cityId: reqNum(),
  // FE requires zip, BE optional -> required
  zip: req(5, 9).regex(/^[A-Za-z0-9 -]+$/, 'Letters, digits, spaces or dashes'),
});

export const jobTypeSchema = z.object({
  name: req(2, 55),
  description: opt(2, 155),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a color'),
});

export const roleSchema = z.object({
  name: req(2, 50),
  description: opt(2, 100),
  dashboard: z.enum(['Manager', 'Employee'], { error: 'Required' }),
  trackPendingInteractions: z.boolean(),
  permissionIds: z.array(z.number()).min(1, 'Grant at least one permission'),
});

export const profileQuestionSchema = z
  .object({
    question: req(2, 55),
    required: z.boolean(),
    answerFormat: z.enum(['text', 'multiple_choice']),
    options: z.array(req(2, 155)),
  })
  .superRefine((v, ctx) => {
    if (v.answerFormat !== 'multiple_choice') return;
    const { dynamicQuestionOptionMin: min, dynamicQuestionOptionMax: max } = ADMIN_SETTINGS;
    if (v.options.length < min || v.options.length > max)
      ctx.addIssue({ code: 'custom', path: ['options'], message: `Add ${min}–${max} options` });
  });

export const skillCategorySchema = z.object({
  name: req(2, 55),
  weightedTierId: reqNum(),
  description: opt(2, 155),
});

export const photoRefSchema = z.object({
  id: z.string(),
  title: req(5, 50),
  description: opt(2, 155),
  file: fileMeta.refine((f) => f !== null, 'Choose an image'),
});

export const videoRefSchema = z
  .object({
    id: z.string(),
    title: req(5, 50),
    description: opt(2, 155),
    type: z.enum(['Add Link', 'Upload Video']),
    source: z.enum(['YouTube', 'Vimeo', 'Other', '']),
    link: z.string().trim(),
    file: fileMeta,
  })
  .superRefine((v, ctx) => {
    if (v.type === 'Add Link') {
      if (!v.source) ctx.addIssue({ code: 'custom', path: ['source'], message: 'Required' });
      if (!z.url().safeParse(v.link).success) ctx.addIssue({ code: 'custom', path: ['link'], message: 'Enter a valid URL' });
    } else if (!v.file) ctx.addIssue({ code: 'custom', path: ['file'], message: 'Choose a video' });
  });

export const quizQuestionSchema = z
  .object({
    id: z.string(),
    question: req(2, 255),
    isRequired: z.boolean(),
    options: z.array(req(2, 50)),
    correctAnswer: z.number({ error: 'Required' }).int().min(0, 'Required'),
    description: opt(2, 100),
  })
  .superRefine((v, ctx) => {
    const { skillQuestionOptionMin: min, skillQuestionOptionMax: max } = ADMIN_SETTINGS;
    if (v.options.length < min || v.options.length > max)
      ctx.addIssue({ code: 'custom', path: ['options'], message: `Add ${min}–${max} options` });
    if (v.correctAnswer >= v.options.length) ctx.addIssue({ code: 'custom', path: ['correctAnswer'], message: 'Required' });
  });

export const skillSchema = z.object({
  name: req(2, 55),
  categoryId: reqId,
  jobTypeIds: reqIds,
  description: opt(2, 1000),
  explanation: fileMeta,
  photos: z.array(photoRefSchema),
  videos: z.array(videoRefSchema),
  quiz: z.array(quizQuestionSchema),
});

export const levelSchema = z.object({
  level: z.number(),
  name: req(2, 25),
  description: opt(2, 100),
  pointRangeFrom: z.number(),
  pointRangeTo: z.number(),
  range: z.number({ error: 'Required' }).int('Whole numbers only').min(1, 'At least 1').max(100000),
});

export const interactionFactorSchema = z.object({
  name: req(2, 55),
  description: opt(2, 155),
  jobTypeIds: z.array(z.string()),
  weightedTierId: reqNum(),
});

export const certificateTypeSchema = z.object({
  name: req(2, 55),
  jobTypeIds: reqIds,
  description: opt(2, 155),
  autoAssign: z.boolean(),
});

export const noteTypeSchema = z.object({
  name: req(2, 25),
  description: req(2, 155),
  weightedTierId: reqNum(),
  impactMultiplierId: reqNum(),
  isDefault: z.boolean(),
  sendNotification: z.boolean(),
  notifyManagementUser: z.boolean(),
  readAcknowledgement: z.boolean(),
});

export const taskTypeSchema = z.object({
  name: req(2, 55),
  description: opt(2, 155),
});

export const reportGroupSchema = z.object({
  id: z.string(),
  name: req(3, 255),
  description: opt(0, 1000),
});

export const reportQuestionSchema = z
  .object({
    id: z.string(),
    groupId: z.string().nullable(),
    title: req(2, 255),
    isRequired: z.boolean(),
    isPredefined: z.boolean(),
    questionTypeId: reqNum(),
    options: z.array(req(2, 155)),
    entity: z.enum(['', 'employee', 'task', 'note']),
    dynamicRemark: z.boolean(),
    dynamicAllowMultiple: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if ((v.questionTypeId === 1 || v.questionTypeId === 2) && v.options.length < 2)
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Add at least 2 options' });
    if (v.questionTypeId === 4 && !v.entity) ctx.addIssue({ code: 'custom', path: ['entity'], message: 'Required' });
  });

export const reportSchema = z.object({
  name: req(2, 50),
  locationIds: reqIds,
  jobTypeIds: z.array(z.string()),
  groups: z.array(reportGroupSchema),
  questions: z.array(reportQuestionSchema).min(1, 'Add at least one question'),
});

export const feedbackQuestionSchema = z
  .object({
    category: z.enum(['Manager', 'Location']),
    question: req(2, 155),
    isRequired: z.boolean(),
    locationIds: z.array(z.string()),
    sequence: z.number(),
  })
  .superRefine((v, ctx) => {
    if (v.category === 'Location' && !v.locationIds.length)
      ctx.addIssue({ code: 'custom', path: ['locationIds'], message: 'Select at least one' });
  });

const dateRange = <T extends { startDate: string; endDate: string }>(v: T, ctx: z.RefinementCtx) => {
  if (v.startDate && v.endDate && v.endDate < v.startDate)
    ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must be after the start date' });
};

export const competitionSchema = z
  .object({
    name: req(5, 160),
    startDate: date,
    endDate: date,
    description: opt(1, 1000),
    banner: fileMeta,
    locationIds: reqIds,
    jobTypeIds: z.array(z.string()),
    employeeIds: reqIds,
  })
  .superRefine(dateRange);

export const announcementSchema = z
  .object({
    name: req(5, 160),
    description: z.string().refine((h) => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim().length >= 5, 'At least 5 characters'),
    emailNoti: z.boolean(),
    pushNoti: z.boolean(),
    smsNoti: z.boolean(),
    startDate: date,
    endDate: date,
    locationIds: reqIds,
    jobTypeIds: z.array(z.string()),
    employeeIds: reqIds,
  })
  .superRefine(dateRange);

const maxLen = (n: number) => z.string().max(n, `At most ${n} characters`);

export const automationSchema = z
  .object({
    name: req(2, 100),
    eventCode: reqNum('Choose an event'),
    refiner1: z.string(),
    refiner2: z.string(),
    workAnniversaryYear: z.string(),
    actionCode: reqNum('Choose an action'),
    taskKind: z.number(),
    taskTitle: maxLen(40),
    taskDescription: maxLen(1000),
    taskTypeId: z.string(),
    taskIsGroup: z.boolean(),
    taskIsPrivate: z.boolean(),
    dueNumber: z.string(),
    dueUnit: z.number(),
    skillReviewTrainingId: z.string(),
    skillReviewDescription: maxLen(1000),
    emailSubject: maxLen(100),
    emailBody: z.string(),
    smsText: maxLen(160),
    pushTitle: maxLen(40),
    pushText: maxLen(140),
    announcementTitle: maxLen(40),
    announcementText: maxLen(1000),
    announcementEmail: z.boolean(),
    announcementPush: z.boolean(),
    announcementSms: z.boolean(),
    assignPointsQuantity: z.string(),
    assignPointsReason: maxLen(160),
    recipientCode: reqNum('Choose a recipient'),
    recipientEmail: z.string(),
    recipientPhoneNumber: z.string(),
    recipientSelectedUsers: z.array(z.string()),
    recipientLocationsJobTypes: z.array(z.object({ locationId: z.string(), jobTypeId: z.string() })),
  })
  .superRefine((v, ctx) => {
    const need = (path: keyof typeof v, ok: boolean, message = 'Required') => {
      if (!ok) ctx.addIssue({ code: 'custom', path: [path], message });
    };
    const dueOk = /^\d{1,4}$/.test(v.dueNumber) && Number(v.dueNumber) > 0;
    // Event refiners
    if ([2, 3, 6, 7].includes(v.eventCode)) need('refiner1', !!v.refiner1);
    if (v.eventCode === 6) need('refiner2', !!v.refiner2);
    if (v.eventCode === 4) {
      need('refiner1', !!v.refiner1);
      if (v.refiner1 === '5') need('workAnniversaryYear', /^\d{1,2}$/.test(v.workAnniversaryYear) && Number(v.workAnniversaryYear) > 0, 'Enter a year');
    }
    // Action fields
    switch (v.actionCode) {
      case 1:
        if (v.taskKind === 2) {
          need('skillReviewTrainingId', !!v.skillReviewTrainingId);
          need('dueNumber', dueOk, '1–9999');
        } else {
          need('taskTitle', v.taskTitle.trim().length > 0);
          need('taskTypeId', !!v.taskTypeId);
          need('dueNumber', dueOk, '1–9999');
        }
        break;
      case 2:
        need('emailSubject', v.emailSubject.trim().length > 0);
        need('emailBody', v.emailBody.trim().length > 0);
        break;
      case 3:
        need('smsText', v.smsText.trim().length > 0);
        break;
      case 4:
        need('pushTitle', v.pushTitle.trim().length > 0);
        need('pushText', v.pushText.trim().length > 0);
        break;
      case 5:
        need('announcementTitle', v.announcementTitle.trim().length > 0);
        need('announcementText', v.announcementText.trim().length > 0);
        need('dueNumber', dueOk, '1–9999');
        break;
      case 6:
        need('assignPointsQuantity', /^-?\d+$/.test(v.assignPointsQuantity) && Number(v.assignPointsQuantity) !== 0, 'Enter a non-zero whole number');
        need('assignPointsReason', v.assignPointsReason.trim().length > 0);
        break;
    }
    // Recipient
    if (v.recipientCode === 3) need('recipientPhoneNumber', /^\+?[\d\s().-]{10,20}$/.test(v.recipientPhoneNumber), 'Enter a phone number');
    if (v.recipientCode === 6) need('recipientEmail', z.email().safeParse(v.recipientEmail).success, 'Enter a valid email');
    if (v.recipientCode === 5) need('recipientSelectedUsers', v.recipientSelectedUsers.length > 0, 'Select at least one user');
    if (v.recipientCode === 4)
      need(
        'recipientLocationsJobTypes',
        v.recipientLocationsJobTypes.length > 0 && v.recipientLocationsJobTypes.every((x) => x.locationId || x.jobTypeId),
        'Add at least one criteria row with a location or job type',
      );
  });

export const configSchema = z
  .object({
    time_zone: z.string().min(1, 'Required'),
    date_format: z.string().min(1, 'Required'),
    time_format: z.enum(['HH:mm', 'HH:mm A']),
    points_for_positive_performance: z.number({ error: 'Required' }).int().min(1, '1–9').max(9, '1–9'),
    deduct_enabled: z.boolean(),
    deduct_points: z.union([z.number(), z.literal('')]),
    extra_enabled: z.boolean(),
    threshold_score_for_points_calculation: z.string(),
    additional_points_for_points_calculation: z.union([z.number(), z.literal('')]),
    cron_points_calculation: time,
    cron_task_overDue: time,
    cron_certificate_expire: time,
    cron_competiton_completion: time,
    cron_points_notification: time,
    notification_mail_all_users: z.boolean(),
    expire_certificate_days_limit: z.number({ error: 'Required' }).int().min(1).max(90),
    cron_certificate_report_submission: time,
    cron_report_submission: time,
    cron_360feedback_report_submission: time,
    receive_360feedback_report_on: z.string().min(1, 'Required'),
    cron_announcement: time,
    cron_announcement_on: z.string().min(1, 'Required'),
    pending_interaction_period_days: z.number({ error: 'Required' }),
    cron_checkin: time,
    checkin_points_calculation: z.boolean(),
    allow_multiple_checkin: z.boolean(),
    note_notification_roles: z.array(z.string()),
  })
  .superRefine((v, ctx) => {
    if (v.deduct_enabled && !(typeof v.deduct_points === 'number' && v.deduct_points >= 1 && v.deduct_points <= 9))
      ctx.addIssue({ code: 'custom', path: ['deduct_points'], message: '1–9' });
    if (v.extra_enabled) {
      const n = v.additional_points_for_points_calculation;
      if (!(typeof n === 'number' && n >= 1 && n <= 999))
        ctx.addIssue({ code: 'custom', path: ['additional_points_for_points_calculation'], message: '1–999' });
      if (!v.threshold_score_for_points_calculation)
        ctx.addIssue({ code: 'custom', path: ['threshold_score_for_points_calculation'], message: 'Required' });
    }
  });

export const collaboratorSchema = z.object({
  firstName: req(2, 25),
  lastName: req(2, 25),
  email: req(5, 80).pipe(z.email('Invalid email')),
  roleId: reqId,
});
