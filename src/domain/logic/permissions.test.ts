import { describe, expect, it } from 'vitest';
import { togglePermission } from './permissions';

describe('permission tree rules', () => {
  it('a child can only be granted when its parent is granted', () => {
    // 3 Add_Employee has parent 1 View_Employees
    expect(togglePermission([], 3, true)).toEqual([]);
    expect(togglePermission([1], 3, true)).toEqual([1, 3]);
  });

  it('revoking a parent revokes all its descendants', () => {
    // 30 -> 31 -> 33 (Save_Scenario)
    expect(togglePermission([30, 31, 33, 1], 30, false)).toEqual([1]);
  });
});
