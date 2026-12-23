import { describe, expect, it } from 'vitest';
import type { Permission } from '../seed/types';
import { selectModule, togglePermission } from './permissions';

const perm = (id: number, moduleId: number, parentId = 0): Permission => ({
  id,
  moduleId,
  parentId,
  name: `P${id}`,
  code: `P${id}`,
  description: '',
  sequence: id,
});

// Module 1: 1 -> 3. Module 2: 30 -> 31 -> 33, plus 40 whose parent 3 lives in module 1.
const PERMS = [perm(1, 1), perm(3, 1, 1), perm(30, 2), perm(31, 2, 30), perm(33, 2, 31), perm(40, 2, 3)];

describe('permission tree rules', () => {
  it('a child can only be granted when its parent is granted', () => {
    expect(togglePermission(PERMS, [], 3, true)).toEqual([]);
    expect(togglePermission(PERMS, [1], 3, true)).toEqual([1, 3]);
  });

  it('revoking a parent revokes all its descendants', () => {
    expect(togglePermission(PERMS, [30, 31, 33, 1], 30, false)).toEqual([1]);
  });

  it('selecting a module also grants parents from other modules', () => {
    expect(selectModule(PERMS, [], 2, true).sort((a, b) => a - b)).toEqual([1, 3, 30, 31, 33, 40]);
  });
});
