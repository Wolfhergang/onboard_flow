import { ot360Request } from './ot360';
import type { Permission, PermissionModule, QuestionType } from '@/domain/seed/types';

/**
 * Master catalogs used by the onboarding steps, from the same endpoints as the OT360 app. All need
 * the session token (`isLoggedIn` policy) but no specific permission.
 */

export interface NamedItem {
  id: number;
  name: string;
}

export interface OptionLimits {
  min: number;
  max: number;
}

export interface PendingInteractionPeriod {
  value: number;
  label: string;
  isDefault: boolean;
}

export interface PermissionCatalog {
  modules: PermissionModule[];
  permissions: Permission[];
}

/** GET v1/master/weighted-tier (masterdb, active rows, by score desc) */
export async function getWeightedTiers(token: string): Promise<NamedItem[]> {
  const rows = await ot360Request<{ weighted_tier_id: number; name: string }[]>('v1/master/weighted-tier', {
    token,
  });
  return (rows ?? []).map((r) => ({ id: r.weighted_tier_id, name: r.name }));
}

/** GET v1/master/impact-multiplier (masterdb; system-only multipliers excluded, by name) */
export async function getImpactMultipliers(token: string): Promise<NamedItem[]> {
  const rows = await ot360Request<{ impact_multiplier_id: number; name: string }[]>(
    'v1/master/impact-multiplier',
    { token },
  );
  return (rows ?? []).map((r) => ({ id: r.impact_multiplier_id, name: r.name }));
}

/** GET v1/payment/pending-interaction-periods */
export async function getPendingInteractionPeriods(token: string): Promise<PendingInteractionPeriod[]> {
  const rows = await ot360Request<{ value: number; label: string; is_default: boolean }[]>(
    'v1/payment/pending-interaction-periods',
    { token },
  );
  return (rows ?? []).map((r) => ({
    value: Number(r.value),
    label: r.label,
    isDefault: Boolean(r.is_default),
  }));
}

/** admin_settings rows `{ code, value }` → `{ min, max }`; `value` is a string or number depending on the service. */
function toLimits(
  rows: { code: string; value: string | number }[] | undefined,
  prefix: string,
): OptionLimits {
  const value = (suffix: string) => {
    const row = (rows ?? []).find((r) => r.code === `${prefix}_${suffix}`);
    const n = Number(row?.value);
    if (!row || !Number.isFinite(n)) throw new Error(`Missing ${prefix}_${suffix} setting.`);
    return n;
  };
  return { min: value('min'), max: value('max') };
}

/** GET v1/master/dynamic-question-option-min-max (masterdb admin_settings) */
export async function getProfileQuestionOptionLimits(token: string): Promise<OptionLimits> {
  const rows = await ot360Request<{ code: string; value: string }[]>(
    'v1/master/dynamic-question-option-min-max',
    {
      token,
    },
  );
  return toLimits(rows, 'dynamic_question_option');
}

/** GET v1/training/skillquiz-question-option-min-max (masterdb admin_settings) */
export async function getSkillQuizOptionLimits(token: string): Promise<OptionLimits> {
  const rows = await ot360Request<{ code: string; value: number }[]>(
    'v1/training/skillquiz-question-option-min-max',
    { token },
  );
  return toLimits(rows, 'skill_question_option');
}

/** GET v1/master/findQuestionType (tenant DB, active rows) */
export async function getQuestionTypes(token: string): Promise<QuestionType[]> {
  const rows = await ot360Request<{ question_type_id: number; title: string; field_type: string }[]>(
    'v1/master/findQuestionType',
    { token },
  );
  return (rows ?? []).map((r) => ({ id: r.question_type_id, title: r.title, fieldType: r.field_type }));
}

/** GET v1/master/module-permission (tenant DB; active modules that have permissions, by sequence) */
export async function getPermissionCatalog(token: string): Promise<PermissionCatalog> {
  const rows = await ot360Request<
    {
      module_id: number;
      module: string;
      code: string;
      sequence: number;
      permissions: {
        permission_id: number;
        permission_module_id: number;
        parent_permission_id: number | null;
        name: string;
        code: string;
        description: string | null;
        sequence: number;
      }[];
    }[]
  >('v1/master/module-permission', { token });
  const modules: PermissionModule[] = [];
  const permissions: Permission[] = [];
  for (const m of rows ?? []) {
    modules.push({ id: m.module_id, name: m.module, code: m.code, sequence: m.sequence });
    for (const p of m.permissions ?? []) {
      permissions.push({
        id: p.permission_id,
        moduleId: p.permission_module_id,
        parentId: p.parent_permission_id ?? 0,
        name: p.name,
        code: p.code,
        description: p.description ?? '',
        sequence: p.sequence,
      });
    }
  }
  return { modules, permissions };
}
