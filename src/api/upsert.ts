import type { UpsertPayload } from '@/domain/payloads';

/**
 * PLACEHOLDER: the onboarding upsert endpoint does not exist yet.
 * Set VITE_ONBOARDING_UPSERT_URL to the real URL once the backend ships it; until then
 * nothing is sent and the payload is only logged.
 */
export const UPSERT_PLACEHOLDER_PATH = '/api/v1/onboarding/upsert';

const configuredUrl = (import.meta.env.VITE_ONBOARDING_UPSERT_URL as string | undefined)?.trim() || undefined;

export type UpsertResult = { ok: true; sent: boolean } | { ok: false; error: string };

/** Sends onboarding data to the upsert endpoint (whole onboarding or a fragment of it). */
export async function sendUpsert(payload: UpsertPayload): Promise<UpsertResult> {
  const url = configuredUrl ?? UPSERT_PLACEHOLDER_PATH;
  console.log('[onboarding] upsert', { url, sent: Boolean(configuredUrl), payload });
  if (!configuredUrl) return { ok: true, sent: false };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: `Upsert failed (${res.status} ${res.statusText}).` };
    return { ok: true, sent: true };
  } catch (e) {
    return { ok: false, error: `Upsert failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}
