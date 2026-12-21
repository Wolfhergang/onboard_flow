import { STEP_BY_ID } from './catalog/steps';
import { deriveSteps, stepStatus } from './logic/derive';
import type { OnboardingData } from './state';
import { refId } from './state';
import type { Rec, StepId, StepStatus } from './types';

/** A request the real backend would receive (prototype logs these instead of sending them). */
export interface ApiRequest {
  method: 'POST' | 'PUT';
  path: string;
  body: unknown;
}

const refs = (ids: string[]) => ids.map(refId);
const created = <T>(list: Rec<T>[]) => list.filter((r) => r.origin === 'onboarding');
const fileName = (f: { name: string } | null) => f?.name ?? null;

/** One step's data inside an upsert payload. */
export interface UpsertStep {
  stepId: StepId;
  number: string;
  title: string;
  status: StepStatus;
  completedAt: string | null;
  /** Platform user id of whoever completed the step. */
  completedById: number | null;
  /** Records of this step, each tagged with the platform resource it maps to. `temp_id` is the upsert key. */
  items: { resource: string; body: unknown }[];
}

/** Body sent to the upsert endpoint. `steps` may hold every step or just one: the endpoint upserts whatever it gets. */
export interface UpsertPayload {
  /** What caused this send (the step that was just completed). */
  trigger: { type: 'step_completed'; stepId: StepId; completedById: number | null; at: string };
  selectedFeatureIds: number[];
  steps: UpsertStep[];
}

/**
 * Builds the upsert payload from the stored onboarding data.
 * `stepIds` defaults to every step in this onboarding (core + feature steps); pass a subset to send fragments.
 */
export function buildUpsertPayload(data: OnboardingData, triggerStepId: StepId, stepIds?: StepId[]): UpsertPayload {
  const platformId = (userId?: string) => data.users.find((u) => u.id === userId)?.platformId ?? null;
  const ids = stepIds ?? deriveSteps(data.selectedFeatureIds);
  const st = data.stepState[triggerStepId];
  return {
    trigger: {
      type: 'step_completed',
      stepId: triggerStepId,
      completedById: platformId(st?.completedBy ?? data.currentUserId),
      at: st?.completedAt ?? new Date().toISOString(),
    },
    selectedFeatureIds: data.selectedFeatureIds,
    steps: ids.map((id) => ({
      stepId: id,
      number: STEP_BY_ID[id].number,
      title: STEP_BY_ID[id].title,
      status: stepStatus(data, id),
      completedAt: data.stepState[id]?.completedAt ?? null,
      completedById: platformId(data.stepState[id]?.completedBy),
      items: buildStepRequests(data, id).map((r) => ({ resource: r.path, body: r.body })),
    })),
  };
}

/** Request bodies shaped after the platform's routes and validators (see docs/FEATURES.md). */
export function buildStepRequests(data: OnboardingData, stepId: StepId): ApiRequest[] {
  const r = data.records;
  switch (stepId) {
    case 'configurations': {
      // The endpoint takes code→value and merges time_format into date_time_format server-side.
      const { date_time_format, ...rest } = data.config;
      return [
        {
          method: 'POST',
          path: '/api/v1/payment/update-account/:account_configuration_id',
          body: { ...rest, time_format: date_time_format.endsWith('A') ? 'HH:mm A' : 'HH:mm' },
        },
      ];
    }
    case 'locations':
      return created(r.locations).map((l) => ({
        method: 'POST',
        path: '/api/v1/master/locations',
        body: {
          temp_id: l.id,
          name: l.data.name,
          parent_location_id: l.data.parentLocationId ? refId(l.data.parentLocationId) : null,
          description: l.data.description,
          address_1: l.data.address1,
          address_2: l.data.address2,
          country_id: l.data.countryId,
          state_id: l.data.stateId,
          city_id: l.data.cityId,
          zip: l.data.zip,
        },
      }));
    case 'jobTypes':
      return created(r.jobTypes).map((j) => ({
        method: 'POST',
        path: '/api/v1/master/jobtype',
        body: { temp_id: j.id, name: j.data.name, description: j.data.description, color: j.data.color },
      }));
    case 'roles':
      return created(r.roles).map((x) => ({
        method: 'POST',
        path: '/api/v1/master/role',
        body: {
          temp_id: x.id,
          name: x.data.name,
          description: x.data.description,
          dashboard: x.data.dashboard,
          track_pending_interactions: x.data.trackPendingInteractions,
          permissions_ids: x.data.permissionIds,
          page: 'add',
        },
      }));
    case 'profileQuestions':
      return created(r.profileQuestions).map((q, i) => ({
        method: 'POST',
        path: '/api/v1/master/dynamic-question',
        body: {
          temp_id: q.id,
          question: q.data.question,
          required: q.data.required,
          answer_format: q.data.answerFormat,
          sequence: i + 1,
          questionOptions:
            q.data.answerFormat === 'multiple_choice'
              ? q.data.options.map((o, s) => ({ option_value: o, sequence: s + 1 }))
              : [],
        },
      }));
    case 'skills':
      return [
        ...created(r.skillCategories).map<ApiRequest>((c) => ({
          method: 'POST',
          path: '/api/v1/master/trainingcategory',
          body: { temp_id: c.id, name: c.data.name, weighted_tier_id: c.data.weightedTierId, description: c.data.description },
        })),
        ...created(r.skills).flatMap<ApiRequest>((s) => [
          {
            method: 'POST',
            path: '/api/v1/master/training',
            body: {
              temp_id: s.id,
              name: s.data.name,
              training_category_id: refId(s.data.categoryId),
              job_type_id: refs(s.data.jobTypeIds),
              description: s.data.description,
              explanation: fileName(s.data.explanation),
            },
          },
          ...s.data.photos.map<ApiRequest>((p, i) => ({
            method: 'POST',
            path: '/api/v1/master/photo-reference',
            body: { training_id: s.id, title: p.title, description: p.description, images: fileName(p.file), sequence: i + 1 },
          })),
          ...s.data.videos.map<ApiRequest>((v, i) => ({
            method: 'POST',
            path: '/api/v1/master/video-reference',
            body: {
              training_id: s.id,
              type: v.type,
              title: v.title,
              description: v.description,
              source: v.type === 'Add Link' ? v.source : undefined,
              link: v.type === 'Add Link' ? v.link : undefined,
              video: v.type === 'Upload Video' ? fileName(v.file) : undefined,
              sequence: i + 1,
            },
          })),
          ...s.data.quiz.map<ApiRequest>((q) => ({
            method: 'POST',
            path: '/api/v1/training/skillquiz/add-question',
            body: {
              skill_id: s.id,
              question: q.question,
              is_required: q.isRequired,
              correct_answer: q.options[q.correctAnswer],
              description: q.description,
              question_options: q.options.map((o, i) => ({ option: o, sequence: i + 1, isCorrectAnswer: i === q.correctAnswer })),
            },
          })),
        ]),
      ];
    case 'levelsFactors':
      return [
        ...created(r.levels).map<ApiRequest>((l) => ({
          method: 'POST',
          path: '/api/v1/master/level',
          body: {
            temp_id: l.id,
            level: l.data.level,
            name: l.data.name,
            description: l.data.description,
            point_range_from: l.data.pointRangeFrom,
            point_range_to: l.data.pointRangeTo,
            range: l.data.range,
          },
        })),
        ...created(r.interactionFactors).map<ApiRequest>((f) => ({
          method: 'POST',
          path: '/api/v1/master/interaction-factor',
          body: {
            temp_id: f.id,
            name: f.data.name,
            description: f.data.description,
            job_type_ids: refs(f.data.jobTypeIds),
            weighted_tier_id: f.data.weightedTierId,
          },
        })),
      ];
    case 'certificateTypes':
      return created(r.certificateTypes).map((c) => ({
        method: 'POST',
        path: '/api/v1/master/certificatetype',
        body: {
          temp_id: c.id,
          name: c.data.name,
          job_types: refs(c.data.jobTypeIds),
          description: c.data.description,
          auto_assign: c.data.autoAssign,
        },
      }));
    case 'noteTaskTypes':
      return [
        ...created(r.noteTypes).map<ApiRequest>((n) => ({
          method: 'POST',
          path: '/api/v1/master/notetype',
          body: {
            temp_id: n.id,
            name: n.data.name,
            description: n.data.description,
            weighted_tier_id: n.data.weightedTierId,
            impact_multiplier_id: n.data.impactMultiplierId,
            is_default: false,
            send_notification: n.data.sendNotification,
            notify_management_user: n.data.notifyManagementUser,
            read_acknowledgement: n.data.readAcknowledgement,
          },
        })),
        ...created(r.taskTypes).map<ApiRequest>((t) => ({
          method: 'POST',
          path: '/api/v1/master/tasktype',
          body: { temp_id: t.id, name: t.data.name, description: t.data.description },
        })),
      ];
    case 'dailyReports':
      return created(r.reports).map((rep) => ({
        method: 'POST',
        path: '/api/v1/dailyreport/report',
        body: {
          temp_id: rep.id,
          name: rep.data.name,
          location_ids: refs(rep.data.locationIds),
          job_type_ids: refs(rep.data.jobTypeIds),
          groups: rep.data.groups.map((g, gi) => ({
            name: g.name,
            description: g.description,
            sequence: gi + 1,
            questions: rep.data.questions.filter((q) => q.groupId === g.id).map(questionBody),
          })),
          questions: rep.data.questions.filter((q) => q.groupId === null).map(questionBody),
        },
      }));
    case 'feedback':
      return created(r.feedbackQuestions).map((q) => ({
        method: 'POST',
        path: '/api/v1/master/feedback-question',
        body: {
          temp_id: q.id,
          feedback_category: q.data.category,
          question: q.data.question,
          is_required: q.data.isRequired,
          location_ids: q.data.category === 'Location' ? refs(q.data.locationIds) : [],
          sequence: q.data.sequence,
        },
      }));
    case 'competitions':
      return created(r.competitions).map((c) => ({
        method: 'POST',
        path: '/api/v1/competition/',
        body: {
          temp_id: c.id,
          name: c.data.name,
          start_date: c.data.startDate,
          end_date: c.data.endDate,
          description: c.data.description,
          banner_image: fileName(c.data.banner),
          location_id: refs(c.data.locationIds),
          job_type_id: refs(c.data.jobTypeIds),
          assignees: refs(c.data.employeeIds),
        },
      }));
    case 'announcements':
      return created(r.announcements).map((a) => ({
        method: 'POST',
        path: '/api/v1/notification/announcement',
        body: {
          temp_id: a.id,
          name: a.data.name,
          description: a.data.description,
          short_description: a.data.description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160),
          email_notification: a.data.emailNoti,
          push_notification: a.data.pushNoti,
          sms_notification: a.data.smsNoti,
          start_date: a.data.startDate,
          end_date: a.data.endDate,
          locations: refs(a.data.locationIds),
          job_types: refs(a.data.jobTypeIds),
          employees: refs(a.data.employeeIds),
        },
      }));
    case 'automations':
      return created(r.automations).map((a) => ({
        method: 'POST',
        path: '/api/v1/notification/automate/add',
        body: automationBody(a.data),
      }));
  }
}

function questionBody(q: OnboardingData['records']['reports'][number]['data']['questions'][number]) {
  return {
    title: q.title,
    is_required: q.isRequired,
    is_predefined: false,
    question_type_id: q.questionTypeId,
    options: q.options.map((o, i) => ({ option_key: String(i + 1), option_value: o, sequence: i + 1 })),
    is_for_dynamic_entity: q.questionTypeId === 4,
    entity: q.questionTypeId === 4 ? q.entity : null,
    dynamic_remark: q.dynamicRemark,
    dynamic_allow_multiple: q.dynamicAllowMultiple,
  };
}

function automationBody(a: OnboardingData['records']['automations'][number]['data']) {
  const body: Record<string, unknown> = {
    name: a.name,
    eventCode: a.eventCode,
    actionCode: a.actionCode,
    recipientCode: a.recipientCode,
    status: 'Active',
  };
  if (a.refiner1) body.refiner1 = a.refiner1;
  if (a.refiner2) body.refiner2 = refId(a.refiner2);
  if (a.workAnniversaryYear) body.workAnniversaryYear = Number(a.workAnniversaryYear);
  switch (a.actionCode) {
    case 1:
      if (a.taskKind === 2)
        Object.assign(body, {
          skillReviewTrainingId: refId(a.skillReviewTrainingId),
          skillReviewDescription: a.skillReviewDescription,
          skillReviewDueDateNumberOfDays: Number(a.dueNumber),
          skillReviewDueDateTypeOfDate: a.dueUnit,
        });
      else
        Object.assign(body, {
          taskTitle: a.taskTitle,
          taskDescription: a.taskDescription,
          taskTypeId: refId(a.taskTypeId),
          taskIsGroup: a.taskIsGroup,
          taskIsPrivate: a.taskIsPrivate,
          taskDueDateNumberOfDays: Number(a.dueNumber),
          taskDueDateTypeOfDate: a.dueUnit,
        });
      break;
    case 2:
      Object.assign(body, { emailSubject: a.emailSubject, emailBody: a.emailBody });
      break;
    case 3:
      Object.assign(body, { smsText: a.smsText });
      break;
    case 4:
      Object.assign(body, { pushTitle: a.pushTitle, pushText: a.pushText });
      break;
    case 5:
      Object.assign(body, {
        announcementTitle: a.announcementTitle,
        announcementText: a.announcementText,
        announcementEmail: a.announcementEmail,
        announcementPush: a.announcementPush,
        announcementSms: a.announcementSms,
        announcementEndDateNumberOfDays: Number(a.dueNumber),
        announcementEndDateTypeOfDate: a.dueUnit,
      });
      break;
    case 6:
      Object.assign(body, { assignPointsQuantity: Number(a.assignPointsQuantity), assignPointsReason: a.assignPointsReason });
      break;
  }
  if (a.recipientCode === 3) body.recipientPhoneNumber = a.recipientPhoneNumber;
  if (a.recipientCode === 6) body.recipientEmail = a.recipientEmail;
  if (a.recipientCode === 5) body.recipientSelectedUsers = refs(a.recipientSelectedUsers);
  if (a.recipientCode === 4)
    body.recipientLocationsJobTypes = a.recipientLocationsJobTypes.map((x) => ({
      location_id: refId(x.locationId),
      job_type_id: refId(x.jobTypeId),
    }));
  return body;
}
