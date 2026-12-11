import { PERMISSIONS } from '../seed/generated';

export const childrenOf = (id: number) => PERMISSIONS.filter((p) => p.parentId === id);
const descendants = (id: number): number[] => childrenOf(id).flatMap((c) => [c.id, ...descendants(c.id)]);
export const permissionById = new Map(PERMISSIONS.map((p) => [p.id, p]));

/** Granting a permission requires its parent to be granted (platform rule). */
export function togglePermission(selected: number[], id: number, on: boolean): number[] {
  if (on) {
    const parent = permissionById.get(id)?.parentId;
    if (parent && !selected.includes(parent)) return selected;
    return [...new Set([...selected, id])];
  }
  const drop = new Set([id, ...descendants(id)]);
  return selected.filter((x) => !drop.has(x));
}

/** Select all in a module: add parents first so children are allowed. */
export function selectModule(selected: number[], moduleId: number, on: boolean) {
  const perms = PERMISSIONS.filter((p) => p.moduleId === moduleId).map((p) => p.id);
  if (!on) {
    const drop = new Set(perms.flatMap((p) => [p, ...descendants(p)]));
    return selected.filter((x) => !drop.has(x));
  }
  // Include parents that live in other modules (e.g. Edit Date of Hire under Edit Information).
  const withParents = new Set(perms);
  for (const p of perms) {
    let parent = permissionById.get(p)?.parentId;
    while (parent) {
      withParents.add(parent);
      parent = permissionById.get(parent)?.parentId;
    }
  }
  return [...new Set([...selected, ...withParents])];
}
