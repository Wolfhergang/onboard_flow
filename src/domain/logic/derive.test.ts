import { describe, expect, it } from 'vitest';
import { CORE_STEP_IDS } from '../catalog/steps';
import { createInitialData, type OnboardingData } from '../state';
import type { StepId } from '../types';
import {
  blockingSteps,
  canCompleteStep,
  canEditStep,
  dependenciesOf,
  deriveSteps,
  droppedSteps,
  isSetupComplete,
  progress,
  stepStatus,
  suggestedOrder,
} from './derive';

const complete = (d: OnboardingData, ...ids: StepId[]) => {
  for (const id of ids) d.stepState[id] = { ...d.stepState[id], completedAt: '2026-01-01', completedBy: 'user-admin' };
  return d;
};

describe('deriveSteps', () => {
  it('always includes the 4 core steps', () => {
    expect(deriveSteps([])).toEqual(['configurations', 'locations', 'jobTypes', 'roles']);
    expect(CORE_STEP_IDS).toHaveLength(4);
  });

  it('adds optional steps from features and dedupes them', () => {
    // #5 and #7 both add skills; #16 adds levels + competitions
    expect(deriveSteps([5, 7, 16])).toEqual([...CORE_STEP_IDS, 'skills', 'levelsFactors', 'competitions']);
  });

  it('core-only features add nothing', () => {
    expect(deriveSteps([2, 3, 22, 25, 28, 29, 31])).toEqual(CORE_STEP_IDS);
  });

  it('ignores unknown / excluded features', () => {
    expect(deriveSteps([21, 30, 999])).toEqual(CORE_STEP_IDS);
  });
});

describe('droppedSteps', () => {
  it('drops only steps no remaining feature needs', () => {
    expect(droppedSteps([14, 16], [14])).toEqual(['competitions']);
    expect(droppedSteps([14, 16], [])).toEqual(['levelsFactors', 'competitions']);
    expect(droppedSteps([5, 7], [5])).toEqual([]);
  });
});

describe('dependencies', () => {
  it('automations depend on skills/levels/note types only when derived', () => {
    expect(dependenciesOf('automations', deriveSteps([26]))).toEqual([]);
    expect(dependenciesOf('automations', deriveSteps([26, 5, 14, 12]))).toEqual([
      'skills',
      'levelsFactors',
      'noteTaskTypes',
    ]);
  });

  it('blocks until prerequisites are complete', () => {
    const d = createInitialData();
    d.selectedFeatureIds = [16];
    expect(blockingSteps(d, 'competitions')).toEqual(['locations', 'jobTypes']);
    expect(stepStatus(d, 'competitions')).toBe('blocked');
    complete(d, 'locations');
    expect(blockingSteps(d, 'competitions')).toEqual(['jobTypes']);
    complete(d, 'jobTypes');
    expect(stepStatus(d, 'competitions')).toBe('available');
  });
});

describe('status & access', () => {
  it('in_progress once onboarding data exists, completed after completion', () => {
    const d = createInitialData();
    expect(stepStatus(d, 'locations')).toBe('available');
    d.records.locations.push({ id: 'l1', origin: 'onboarding', createdBy: 'user-admin', createdAt: '', data: {} as never });
    expect(stepStatus(d, 'locations')).toBe('in_progress');
    complete(d, 'locations');
    expect(stepStatus(d, 'locations')).toBe('completed');
  });

  it('seeded records do not count as progress', () => {
    const d = createInitialData();
    expect(d.records.roles.length).toBe(3);
    expect(stepStatus(d, 'roles')).toBe('available');
  });

  it('completed steps are no longer editable', () => {
    const d = createInitialData();
    expect(canEditStep(d, 'locations')).toBe(true);
    complete(d, 'locations');
    expect(canEditStep(d, 'locations')).toBe(false);
  });

  it('completion is refused while blocked or missing records', () => {
    const d = createInitialData();
    d.selectedFeatureIds = [16];
    expect(canCompleteStep(d, 'competitions').ok).toBe(false);
    // Locations needs at least one record
    expect(canCompleteStep(d, 'locations')).toEqual({
      ok: false,
      reason: 'Add at least 1 record before completing this step.',
    });
    d.records.locations.push({ id: 'l1', origin: 'onboarding', createdBy: 'user-admin', createdAt: '', data: {} as never });
    expect(canCompleteStep(d, 'locations').ok).toBe(true);
    // Steps outside the derived set can't be completed
    expect(canCompleteStep(d, 'skills').ok).toBe(false);
  });

  it('progress counts derived steps', () => {
    const d = complete(createInitialData(), 'locations');
    expect(progress(d)).toEqual({ done: 1, total: 4, pct: 25 });
  });

  it('setup is complete only when every derived step is completed', () => {
    const d = createInitialData();
    expect(isSetupComplete(d)).toBe(false);
    complete(d, ...CORE_STEP_IDS.slice(0, -1));
    expect(isSetupComplete(d)).toBe(false);
    complete(d, ...CORE_STEP_IDS);
    expect(isSetupComplete(d)).toBe(true);
  });

  it('suggested order puts every prerequisite before the step that needs it', () => {
    const derived: StepId[] = ['automations', 'competitions', 'skills', 'levelsFactors', 'locations', 'jobTypes', 'roles'];
    const order = suggestedOrder(derived);
    expect(order).toHaveLength(derived.length);
    for (const id of order)
      for (const dep of dependenciesOf(id, derived)) expect(order.indexOf(dep)).toBeLessThan(order.indexOf(id));
  });
});
