import { STEP_BY_ID } from '../catalog/steps';
import type { Lock, StepId } from '../types';

export const LOCK_TTL_MS = 30 * 60 * 1000;

export const lockKey = (entity: string, recordId: string) => `${entity}:${recordId}`;

export const isExpired = (lock: Lock, now: number = Date.now()) => now - lock.lastActivity > LOCK_TTL_MS;

export type LockResult = { ok: true; locks: Record<string, Lock> } | { ok: false; heldBy: string };

/** Acquire (or re-acquire) a lock. Fails if someone else holds a non-expired lock. */
export function acquire(locks: Record<string, Lock>, key: string, userId: string, now: number = Date.now()): LockResult {
  const current = locks[key];
  if (current && current.userId !== userId && !isExpired(current, now)) return { ok: false, heldBy: current.userId };
  return {
    ok: true,
    locks: {
      ...locks,
      [key]: { userId, acquiredAt: current?.userId === userId ? current.acquiredAt : now, lastActivity: now },
    },
  };
}

/** Refresh the activity timestamp if the user still holds the lock. */
export function touch(locks: Record<string, Lock>, key: string, userId: string, now: number = Date.now()) {
  const current = locks[key];
  if (!current || current.userId !== userId || isExpired(current, now)) return locks;
  return { ...locks, [key]: { ...current, lastActivity: now } };
}

/** Release a lock held by the user. Admin force-release passes `force`. */
export function release(locks: Record<string, Lock>, key: string, userId: string, force = false) {
  const current = locks[key];
  if (!current || (!force && current.userId !== userId)) return locks;
  const next = { ...locks };
  delete next[key];
  return next;
}

export function sweep(locks: Record<string, Lock>, now: number = Date.now()) {
  const expired = Object.entries(locks).filter(([, l]) => isExpired(l, now));
  if (!expired.length) return locks;
  const next = { ...locks };
  for (const [k] of expired) delete next[k];
  return next;
}

/** Does `userId` hold a live lock on `key`? */
export const holds = (locks: Record<string, Lock>, key: string, userId: string, now: number = Date.now()) =>
  Boolean(locks[key] && locks[key].userId === userId && !isExpired(locks[key], now));

export function activeLocksForStep(locks: Record<string, Lock>, stepId: StepId, now: number = Date.now()) {
  const def = STEP_BY_ID[stepId];
  const prefixes = def.entities.map((e) => `${e}:`);
  return Object.entries(locks).filter(
    ([k, l]) => !isExpired(l, now) && (prefixes.some((p) => k.startsWith(p)) || def.lockKeys?.includes(k)),
  );
}
