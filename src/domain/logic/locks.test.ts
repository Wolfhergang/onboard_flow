import { describe, expect, it } from 'vitest';
import { acquire, activeLocksForStep, holds, isExpired, LOCK_TTL_MS, release, sweep, touch } from './locks';

const T0 = 1_000_000;

describe('locks', () => {
  it('acquire fails while another user holds a live lock', () => {
    const a = acquire({}, 'locations:1', 'ana', T0);
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    const b = acquire(a.locks, 'locations:1', 'bob', T0 + 1000);
    expect(b).toEqual({ ok: false, heldBy: 'ana' });
  });

  it('re-acquire by the holder keeps acquiredAt and refreshes activity', () => {
    const a = acquire({}, 'k', 'ana', T0);
    if (!a.ok) throw new Error();
    const again = acquire(a.locks, 'k', 'ana', T0 + 5000);
    if (!again.ok) throw new Error();
    expect(again.locks.k).toEqual({ userId: 'ana', acquiredAt: T0, lastActivity: T0 + 5000 });
  });

  it('expires after 30 minutes of inactivity and can then be taken', () => {
    const a = acquire({}, 'k', 'ana', T0);
    if (!a.ok) throw new Error();
    expect(isExpired(a.locks.k, T0 + LOCK_TTL_MS)).toBe(false);
    expect(isExpired(a.locks.k, T0 + LOCK_TTL_MS + 1)).toBe(true);
    expect(acquire(a.locks, 'k', 'bob', T0 + LOCK_TTL_MS + 1).ok).toBe(true);
  });

  it('touch extends only the holder\'s live lock', () => {
    const a = acquire({}, 'k', 'ana', T0);
    if (!a.ok) throw new Error();
    expect(touch(a.locks, 'k', 'bob', T0 + 10).k.lastActivity).toBe(T0);
    const t = touch(a.locks, 'k', 'ana', T0 + LOCK_TTL_MS - 1);
    expect(isExpired(t.k, T0 + LOCK_TTL_MS + 100)).toBe(false);
  });

  it('release needs the holder unless forced (admin)', () => {
    const a = acquire({}, 'k', 'ana', T0);
    if (!a.ok) throw new Error();
    expect(release(a.locks, 'k', 'bob').k).toBeDefined();
    expect(release(a.locks, 'k', 'bob', true).k).toBeUndefined();
    expect(release(a.locks, 'k', 'ana').k).toBeUndefined();
  });

  it('sweep removes expired locks only', () => {
    const locks = {
      old: { userId: 'a', acquiredAt: T0, lastActivity: T0 },
      fresh: { userId: 'b', acquiredAt: T0, lastActivity: T0 + LOCK_TTL_MS },
    };
    expect(Object.keys(sweep(locks, T0 + LOCK_TTL_MS + 1))).toEqual(['fresh']);
    expect(holds(locks, 'fresh', 'b', T0 + LOCK_TTL_MS + 1)).toBe(true);
  });

  it('activeLocksForStep matches the step entities and extra keys', () => {
    const l = { userId: 'a', acquiredAt: T0, lastActivity: T0 };
    const locks = { 'skills:1': l, 'skillCategories:2': l, 'locations:3': l, 'config:main': l };
    expect(activeLocksForStep(locks, 'skills', T0).map(([k]) => k)).toEqual(['skills:1', 'skillCategories:2']);
    expect(activeLocksForStep(locks, 'configurations', T0).map(([k]) => k)).toEqual(['config:main']);
  });
});
