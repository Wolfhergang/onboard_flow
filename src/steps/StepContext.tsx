import { createContext, useContext } from 'react';
import type { StepId } from '@/domain/types';

export interface StepCtx {
  stepId: StepId;
  /** Current user may add/edit data in this step right now. */
  editable: boolean;
}

export const StepContext = createContext<StepCtx | null>(null);

export function useStep() {
  const ctx = useContext(StepContext);
  if (!ctx) throw new Error('useStep must be used inside a step page');
  return ctx;
}
