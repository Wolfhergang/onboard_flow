import { describe, expect, it } from 'vitest';
import {
  automationSchema,
  locationSchema,
  profileQuestionSchema,
  quizQuestionSchema,
  reportSchema,
} from './schemas';

const loc = { name: 'Downtown', parentLocationId: '', description: '', address1: '', address2: '', countryId: 1, stateId: 11, cityId: 111, zip: '90001' };

describe('stricter-of-both validation', () => {
  it('location zip is required (FE) and 5–9 chars (BE)', () => {
    expect(locationSchema.safeParse(loc).success).toBe(true);
    expect(locationSchema.safeParse({ ...loc, zip: '' }).success).toBe(false);
    expect(locationSchema.safeParse({ ...loc, zip: '1234' }).success).toBe(false);
    expect(locationSchema.safeParse({ ...loc, name: 'A' }).success).toBe(false);
    expect(locationSchema.safeParse({ ...loc, description: 'x' }).success).toBe(false);
  });

  it('profile question multiple choice needs 2–6 options', () => {
    const q = { question: 'Shirt size', required: false, answerFormat: 'multiple_choice', options: ['S'] };
    expect(profileQuestionSchema.safeParse(q).success).toBe(false);
    expect(profileQuestionSchema.safeParse({ ...q, options: ['Small', 'Large'] }).success).toBe(true);
    expect(profileQuestionSchema.safeParse({ ...q, answerFormat: 'text', options: [] }).success).toBe(true);
  });

  it('quiz question needs 2–4 options and a valid correct answer', () => {
    const q = { id: '1', question: 'Why?', isRequired: true, options: ['Yes', 'No'], correctAnswer: 1, description: '' };
    expect(quizQuestionSchema.safeParse(q).success).toBe(true);
    expect(quizQuestionSchema.safeParse({ ...q, correctAnswer: 2 }).success).toBe(false);
    expect(quizQuestionSchema.safeParse({ ...q, options: ['a1', 'b2', 'c3', 'd4', 'e5'] }).success).toBe(false);
  });

  it('report needs at least one question and choice questions need options', () => {
    const base = { name: 'Closing', locationIds: ['l'], jobTypeIds: [], groups: [], questions: [] };
    expect(reportSchema.safeParse(base).success).toBe(false);
    const q = { id: 'q', groupId: null, title: 'Cash ok?', isRequired: true, isPredefined: false, questionTypeId: 1, options: [], entity: '', dynamicRemark: false, dynamicAllowMultiple: false };
    expect(reportSchema.safeParse({ ...base, questions: [q] }).success).toBe(false);
    expect(reportSchema.safeParse({ ...base, questions: [{ ...q, options: ['Yes', 'No'] }] }).success).toBe(true);
  });

  it('automation requires action- and recipient-specific fields', () => {
    const a = {
      name: 'Birthday email',
      eventCode: 1,
      refiner1: '',
      refiner2: '',
      workAnniversaryYear: '',
      actionCode: 2,
      taskKind: 1,
      taskTitle: '',
      taskDescription: '',
      taskTypeId: '',
      taskIsGroup: false,
      taskIsPrivate: false,
      dueNumber: '',
      dueUnit: 1,
      skillReviewTrainingId: '',
      skillReviewDescription: '',
      emailSubject: 'Happy birthday',
      emailBody: 'Cheers <<user_name>>',
      smsText: '',
      pushTitle: '',
      pushText: '',
      announcementTitle: '',
      announcementText: '',
      announcementEmail: true,
      announcementPush: true,
      announcementSms: false,
      assignPointsQuantity: '',
      assignPointsReason: '',
      recipientCode: 6,
      recipientEmail: 'hr@example.com',
      recipientPhoneNumber: '',
      recipientSelectedUsers: [],
      recipientLocationsJobTypes: [],
    };
    expect(automationSchema.safeParse(a).success).toBe(true);
    expect(automationSchema.safeParse({ ...a, emailSubject: '' }).success).toBe(false);
    expect(automationSchema.safeParse({ ...a, recipientEmail: 'x' }).success).toBe(false);
    expect(automationSchema.safeParse({ ...a, eventCode: 2 }).success).toBe(false); // level refiner missing
  });
});
