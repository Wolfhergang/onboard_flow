import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UpsertPayload } from '@/domain/payloads';
import type { LocationData } from '@/domain/types';

// Minimal localStorage for the persist middleware in the node test environment.
const mem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
});

const { useOnboarding } = await import('./onboarding');
const s = () => useOnboarding.getState();

const loc: LocationData = {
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

beforeEach(() => s().resetDemo());

describe('onboarding store', () => {
  it('starts with the tenant seed', () => {
    expect(s().records.roles.map((r) => r.data.name)).toEqual(['Admin', 'Manager', 'Employee']);
    expect(s().records.roles[0].data.permissionIds).toHaveLength(104);
    expect(s().records.levels).toHaveLength(10);
    expect(s().records.noteTypes).toHaveLength(5);
    expect(s().records.taskTypes).toHaveLength(3);
    expect(s().config.time_zone).toBe('UTC – 08:00 Pacific Time');
  });

  it('onboarding records can be updated; seeded records are read-only', () => {
    const id = s().addRecord('locations', loc);
    expect(s().updateRecord('locations', id, { ...loc, name: 'Uptown' }).ok).toBe(true);
    expect(s().records.locations[0].data.name).toBe('Uptown');
    const seedRole = s().records.roles[0];
    expect(s().updateRecord('roles', seedRole.id, seedRole.data).ok).toBe(false);
  });

  it('completing a step upserts all stored data and unblocks dependents; completion is final', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    s().setSelection([15, 24]);
    s().addRecord('locations', loc);
    expect(s().completeStep('announcements').ok).toBe(false);
    const res = s().completeStep('locations');
    expect(res.ok).toBe(true);
    // No endpoint configured in tests: the placeholder is logged, not sent.
    expect(res.ok && (await res.sync)).toEqual({ ok: true, sent: false });
    const [, logged] = log.mock.calls.find((c) => c[0] === '[onboarding] upsert')!;
    const { payload } = logged as { payload: UpsertPayload };
    expect(payload.trigger).toMatchObject({
      type: 'step_completed',
      stepId: 'locations',
      completedById: 48213,
    });
    // Every step of the onboarding is included, not just the completed one.
    expect(payload.steps.map((x) => x.stepId)).toEqual([
      'configurations',
      'locations',
      'jobTypes',
      'roles',
      'levelsFactors',
      'announcements',
    ]);
    expect(payload.steps.find((x) => x.stepId === 'locations')).toMatchObject({
      status: 'completed',
      completedById: 48213,
      items: [{ resource: '/api/v1/master/locations', body: expect.objectContaining({ name: loc.name }) }],
    });
    expect(s().completeStep('locations').ok).toBe(false);
    expect(s().completeStep('jobTypes').ok).toBe(false);
    s().addRecord('jobTypes', { name: 'Cashier', description: '', color: '#ff0000' });
    expect(s().completeStep('jobTypes').ok).toBe(true);
    expect(s().completeStep('announcements').ok).toBe(true);
    log.mockRestore();
  });

  it('dropping a feature discards that step data, but never a completed step', () => {
    s().setSelection([14, 24]);
    s().addRecord('announcements', {} as never);
    expect(s().setSelection([14]).ok).toBe(true);
    expect(s().records.announcements).toHaveLength(0);
    // levelsFactors keeps its seed when dropped
    s().completeStep('levelsFactors');
    expect(s().setSelection([]).ok).toBe(false);
    expect(s().records.levels).toHaveLength(10);
  });
});
