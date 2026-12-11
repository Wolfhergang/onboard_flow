import { beforeEach, describe, expect, it, vi } from 'vitest';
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

const loc: LocationData = { name: 'Downtown', parentLocationId: '', description: '', address1: '', address2: '', countryId: 1, stateId: 11, cityId: 111, zip: '90001' };

beforeEach(() => s().resetDemo());

describe('onboarding store', () => {
  it('starts with the tenant seed', () => {
    expect(s().records.roles.map((r) => r.data.name)).toEqual(['Admin', 'Manager', 'Employee']);
    expect(s().records.roles[0].data.permissionIds).toHaveLength(104);
    expect(s().records.levels).toHaveLength(10);
    expect(s().records.noteTypes).toHaveLength(5);
    expect(s().records.taskTypes).toHaveLength(3);
    expect(s().config.time_zone).toBe('UTC');
  });

  it('update requires holding the lock; seeded records are read-only', () => {
    const id = s().addRecord('locations', loc);
    expect(s().updateRecord('locations', id, { ...loc, name: 'X1' }).ok).toBe(false);
    expect(s().acquireLock(`locations:${id}`).ok).toBe(true);
    expect(s().updateRecord('locations', id, { ...loc, name: 'Uptown' }).ok).toBe(true);
    expect(s().records.locations[0].data.name).toBe('Uptown');
    const seedRole = s().records.roles[0];
    s().acquireLock(`roles:${seedRole.id}`);
    expect(s().updateRecord('roles', seedRole.id, seedRole.data).ok).toBe(false);
  });

  it('other users cannot take a held lock; admin can force-release it', () => {
    s().addCollaborator({ firstName: 'Ana', lastName: 'Diaz', email: 'ana@example.com', roleId: 'seed-role-2' });
    const ana = s().users.at(-1)!;
    const id = s().addRecord('locations', loc);
    s().setCurrentUser(ana.id);
    expect(s().acquireLock(`locations:${id}`).ok).toBe(true);
    s().setCurrentUser('user-admin');
    expect(s().acquireLock(`locations:${id}`)).toEqual({ ok: false, heldBy: ana.id });
    s().forceReleaseLock(`locations:${id}`);
    expect(s().acquireLock(`locations:${id}`).ok).toBe(true);
  });

  it('rejects duplicate collaborator emails', () => {
    expect(s().addCollaborator({ firstName: 'A', lastName: 'B', email: 'admin@example.com', roleId: 'seed-role-1' }).ok).toBe(false);
  });

  it('completing a step logs its payload and unblocks dependents; completion is final', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    s().setSelection([16]);
    s().addRecord('locations', loc);
    expect(s().completeStep('competitions').ok).toBe(false);
    expect(s().completeStep('locations').ok).toBe(true);
    expect(log).toHaveBeenCalledWith(
      '[onboarding] step completed',
      expect.objectContaining({
        stepId: 'locations',
        completedBy: 'Jordan Rivera',
        completedById: 48213,
        body: [expect.objectContaining({ name: loc.name })],
      }),
    );
    expect(s().completeStep('locations').ok).toBe(false);
    expect(s().completeStep('jobTypes').ok).toBe(false);
    s().addRecord('jobTypes', { name: 'Cashier', description: '', color: '#ff0000' });
    expect(s().completeStep('jobTypes').ok).toBe(true);
    expect(s().completeStep('competitions').ok).toBe(true);
    log.mockRestore();
  });

  it('completion is blocked while a record in the step is locked', () => {
    const id = s().addRecord('locations', loc);
    s().acquireLock(`locations:${id}`);
    expect(s().completeStep('locations')).toEqual({ ok: false, error: 'Someone is still editing a record in this step.' });
  });

  it('dropping a feature discards that step data, but never a completed step', () => {
    s().setSelection([14, 16]);
    s().addRecord('competitions', {} as never);
    s().setAssignees('competitions', ['user-admin']);
    expect(s().setSelection([14]).ok).toBe(true);
    expect(s().records.competitions).toHaveLength(0);
    expect(s().stepState.competitions.assignees).toEqual([]);
    // levelsFactors keeps its seed when dropped
    s().completeStep('levelsFactors');
    expect(s().setSelection([]).ok).toBe(false);
    expect(s().records.levels).toHaveLength(10);
  });
});
