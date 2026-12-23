import type { Permission } from '../seed/types';

/**
 * Permission tree rules, over the permission catalog loaded from `v1/master/module-permission`.
 * Indexes are built once per catalog list.
 */
export interface PermissionIndex {
  byId: Map<number, Permission>;
  childrenOf: (id: number) => Permission[];
  inModule: (moduleId: number) => Permission[];
}

const indexes = new WeakMap<Permission[], PermissionIndex>();

export function permissionIndex(permissions: Permission[]): PermissionIndex {
  let index = indexes.get(permissions);
  if (!index) {
    const byId = new Map(permissions.map((p) => [p.id, p]));
    const children = new Map<number, Permission[]>();
    const modules = new Map<number, Permission[]>();
    for (const p of permissions) {
      if (p.parentId) children.set(p.parentId, [...(children.get(p.parentId) ?? []), p]);
      modules.set(p.moduleId, [...(modules.get(p.moduleId) ?? []), p]);
    }
    index = {
      byId,
      childrenOf: (id) => children.get(id) ?? [],
      inModule: (moduleId) => modules.get(moduleId) ?? [],
    };
    indexes.set(permissions, index);
  }
  return index;
}

const descendants = (ix: PermissionIndex, id: number): number[] =>
  ix.childrenOf(id).flatMap((c) => [c.id, ...descendants(ix, c.id)]);

/** Granting a permission requires its parent to be granted (platform rule). */
export function togglePermission(
  permissions: Permission[],
  selected: number[],
  id: number,
  on: boolean,
): number[] {
  const ix = permissionIndex(permissions);
  if (on) {
    const parent = ix.byId.get(id)?.parentId;
    if (parent && !selected.includes(parent)) return selected;
    return [...new Set([...selected, id])];
  }
  const drop = new Set([id, ...descendants(ix, id)]);
  return selected.filter((x) => !drop.has(x));
}

/** Select all in a module: add parents first so children are allowed. */
export function selectModule(permissions: Permission[], selected: number[], moduleId: number, on: boolean) {
  const ix = permissionIndex(permissions);
  const perms = ix.inModule(moduleId).map((p) => p.id);
  if (!on) {
    const drop = new Set(perms.flatMap((p) => [p, ...descendants(ix, p)]));
    return selected.filter((x) => !drop.has(x));
  }
  // Include parents that live in other modules (e.g. Edit Date of Hire under Edit Information).
  const withParents = new Set(perms);
  for (const p of perms) {
    let parent = ix.byId.get(p)?.parentId;
    while (parent) {
      withParents.add(parent);
      parent = ix.byId.get(parent)?.parentId;
    }
  }
  return [...new Set([...selected, ...withParents])];
}
