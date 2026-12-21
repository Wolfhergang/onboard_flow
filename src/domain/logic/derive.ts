import { featureById } from '../catalog/features';
import { CORE_STEP_IDS, STEP_BY_ID, STEPS } from '../catalog/steps';
import type { OnboardingData } from '../state';
import type { StepId, StepStatus } from '../types';

/** Core steps plus the optional steps the picked features need, in catalog order. */
export function deriveSteps(featureIds: number[]): StepId[] {
  const set = new Set<StepId>(CORE_STEP_IDS);
  for (const id of featureIds) featureById(id)?.steps.forEach((s) => set.add(s));
  return STEPS.filter((s) => set.has(s.id)).map((s) => s.id);
}

/**
 * Suggested completion order: every step comes after its prerequisites
 * (ties keep catalog order).
 */
export function suggestedOrder(derived: StepId[]): StepId[] {
  const out: StepId[] = [];
  const visit = (id: StepId) => {
    if (out.includes(id)) return;
    dependenciesOf(id, derived).forEach(visit);
    out.push(id);
  };
  derived.forEach(visit);
  return out;
}

/** Effective prerequisites of a step given the derived set. */
export function dependenciesOf(stepId: StepId, derived: StepId[]): StepId[] {
  const def = STEP_BY_ID[stepId];
  const conditional = (def.conditionalDeps ?? []).filter((d) => derived.includes(d));
  return [...def.deps, ...conditional];
}

export const isCompleted = (data: Pick<OnboardingData, 'stepState'>, stepId: StepId) =>
  Boolean(data.stepState[stepId]?.completedAt);

/** Prerequisites that are not complete yet (empty = not blocked). */
export function blockingSteps(data: Pick<OnboardingData, 'stepState' | 'selectedFeatureIds'>, stepId: StepId) {
  const derived = deriveSteps(data.selectedFeatureIds);
  return dependenciesOf(stepId, derived).filter((d) => !isCompleted(data, d));
}

export function hasOnboardingData(data: OnboardingData, stepId: StepId): boolean {
  if (stepId === 'configurations') return Boolean(data.configUpdatedBy);
  return STEP_BY_ID[stepId].entities.some((e) => data.records[e].some((r) => r.origin === 'onboarding'));
}

export function stepStatus(data: OnboardingData, stepId: StepId): StepStatus {
  if (isCompleted(data, stepId)) return 'completed';
  if (blockingSteps(data, stepId).length) return 'blocked';
  return hasOnboardingData(data, stepId) ? 'in_progress' : 'available';
}

/** Can data be added/edited in this step right now? */
export function canEditStep(data: OnboardingData, stepId: StepId) {
  return stepStatus(data, stepId) !== 'completed' && !blockingSteps(data, stepId).length;
}

export type CompleteCheck = { ok: true } | { ok: false; reason: string };

export function canCompleteStep(data: OnboardingData, stepId: StepId): CompleteCheck {
  if (!deriveSteps(data.selectedFeatureIds).includes(stepId)) return { ok: false, reason: 'Step is not part of this onboarding.' };
  if (isCompleted(data, stepId)) return { ok: false, reason: 'Step is already completed.' };
  const blocking = blockingSteps(data, stepId);
  if (blocking.length)
    return { ok: false, reason: `Waiting on ${blocking.map((b) => STEP_BY_ID[b].title).join(', ')}.` };
  const def = STEP_BY_ID[stepId];
  if (def.minRecords && def.entities.reduce((n, e) => n + data.records[e].length, 0) < def.minRecords)
    return { ok: false, reason: `Add at least ${def.minRecords} ${def.minRecords === 1 ? 'record' : 'records'} before completing this step.` };
  return { ok: true };
}

/** Steps that would be dropped if the selection changed from `prev` to `next`. */
export function droppedSteps(prev: number[], next: number[]): StepId[] {
  const after = new Set(deriveSteps(next));
  return deriveSteps(prev).filter((s) => !after.has(s));
}

/** Progress over all derived steps. */
export function progress(data: OnboardingData) {
  const derived = deriveSteps(data.selectedFeatureIds);
  const done = derived.filter((s) => isCompleted(data, s)).length;
  return { done, total: derived.length, pct: derived.length ? Math.round((done / derived.length) * 100) : 0 };
}

/**
 * Every step of this onboarding is completed. The setup is then frozen: the only actions left are
 * configuring the platform and adding features (which adds steps and reopens the setup).
 */
export function isSetupComplete(data: OnboardingData): boolean {
  const p = progress(data);
  return p.total > 0 && p.done === p.total;
}
