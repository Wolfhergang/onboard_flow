import { describe, expect, it } from 'vitest';
import { locationSchema, profileQuestionSchema, quizQuestionSchema, reportSchema } from './schemas';

const loc = {
  name: 'Downtown',
  parentLocationId: '',
  description: '',
  address1: '',
  address2: '',
  // Canada / Alberta / Calgary in the OneTeam360 catalogs.
  countryId: 39,
  stateId: 872,
  cityId: 16259,
  zip: '90001',
};

describe('stricter-of-both validation', () => {
  it('location zip is required (FE) and 5–9 chars (BE)', () => {
    expect(locationSchema.safeParse(loc).success).toBe(true);
    expect(locationSchema.safeParse({ ...loc, zip: '' }).success).toBe(false);
    expect(locationSchema.safeParse({ ...loc, zip: '1234' }).success).toBe(false);
    expect(locationSchema.safeParse({ ...loc, name: 'A' }).success).toBe(false);
    expect(locationSchema.safeParse({ ...loc, description: 'x' }).success).toBe(false);
  });

  it('profile question multiple choice follows the loaded option limits', () => {
    const schema = profileQuestionSchema({ min: 2, max: 6 });
    const q = { question: 'Shirt size', required: false, answerFormat: 'multiple_choice', options: ['S'] };
    expect(schema.safeParse(q).success).toBe(false);
    expect(schema.safeParse({ ...q, options: ['Small', 'Large'] }).success).toBe(true);
    expect(schema.safeParse({ ...q, answerFormat: 'text', options: [] }).success).toBe(true);
    // Limits not loaded yet: multiple choice can't be saved, free text can.
    expect(profileQuestionSchema(undefined).safeParse({ ...q, options: ['Small', 'Large'] }).success).toBe(
      false,
    );
    expect(
      profileQuestionSchema(undefined).safeParse({ ...q, answerFormat: 'text', options: [] }).success,
    ).toBe(true);
  });

  it('quiz question follows the loaded option limits and needs a valid correct answer', () => {
    const schema = quizQuestionSchema({ min: 2, max: 4 });
    const q = {
      id: '1',
      question: 'Why?',
      isRequired: true,
      options: ['Yes', 'No'],
      correctAnswer: 1,
      description: '',
    };
    expect(schema.safeParse(q).success).toBe(true);
    expect(schema.safeParse({ ...q, correctAnswer: 2 }).success).toBe(false);
    expect(schema.safeParse({ ...q, options: ['a1', 'b2', 'c3', 'd4', 'e5'] }).success).toBe(false);
  });

  it('report needs at least one question and choice questions need options', () => {
    const base = { name: 'Closing', locationIds: ['l'], jobTypeIds: [], groups: [], questions: [] };
    expect(reportSchema.safeParse(base).success).toBe(false);
    const q = {
      id: 'q',
      groupId: null,
      title: 'Cash ok?',
      isRequired: true,
      isPredefined: false,
      questionTypeId: 1,
      options: [],
      entity: '',
      dynamicRemark: false,
      dynamicAllowMultiple: false,
    };
    expect(reportSchema.safeParse({ ...base, questions: [q] }).success).toBe(false);
    expect(reportSchema.safeParse({ ...base, questions: [{ ...q, options: ['Yes', 'No'] }] }).success).toBe(
      true,
    );
  });
});
