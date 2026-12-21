/**
 * PLACEHOLDER: the "configure platform" endpoint does not exist yet.
 * Called once every onboarding step is completed. It takes no payload (the backend already has
 * everything from the upserts), acknowledges receipt and returns a session token. The onboarder then
 * sends the admin to the OneTeam360 platform with that token on the URL, for session transfer.
 *
 * Expected response (2xx): { "received": true, "sessionToken": "<opaque token>" }
 *
 * Env:
 * - VITE_ONBOARDING_CONFIGURE_URL: the endpoint. Until set, nothing is sent and no redirect happens.
 * - VITE_OT360_URL: the platform URL to redirect to, e.g. https://app.oneteam360.com/session-transfer
 */
export const CONFIGURE_PLACEHOLDER_PATH = '/api/v1/onboarding/configure';

/** Query parameter the session token is sent in. */
export const SESSION_TOKEN_PARAM = 'sessionToken';

const env = (v: unknown) => (v as string | undefined)?.trim() || undefined;
const configureUrl = env(import.meta.env.VITE_ONBOARDING_CONFIGURE_URL);
const platformUrl = env(import.meta.env.VITE_OT360_URL);

export type ConfigureResult =
  { ok: true; sent: false } | { ok: true; sent: true; redirectUrl: string } | { ok: false; error: string };

/** Platform URL carrying the session token, for session transfer. */
export function platformRedirectUrl(base: string, sessionToken: string): string {
  const url = new URL(base);
  url.searchParams.set(SESSION_TOKEN_PARAM, sessionToken);
  return url.toString();
}

/** Asks the backend to configure the tenant; on success returns where to send the admin. */
export async function requestPlatformConfiguration(): Promise<ConfigureResult> {
  const url = configureUrl ?? CONFIGURE_PLACEHOLDER_PATH;
  console.log('[onboarding] configure platform', { url, sent: Boolean(configureUrl) });
  if (!configureUrl) return { ok: true, sent: false };
  if (!platformUrl)
    return { ok: false, error: 'VITE_OT360_URL is not set, so there is nowhere to redirect to.' };

  try {
    const res = await fetch(configureUrl, { method: 'POST' });
    if (!res.ok) return { ok: false, error: `Configure platform failed (${res.status} ${res.statusText}).` };
    const body = (await res.json().catch(() => null)) as {
      received?: unknown;
      sessionToken?: unknown;
    } | null;
    if (body?.received !== true)
      return { ok: false, error: 'Configure platform: the request was not acknowledged.' };
    if (typeof body.sessionToken !== 'string' || !body.sessionToken)
      return { ok: false, error: 'Configure platform: no session token in the response.' };
    return { ok: true, sent: true, redirectUrl: platformRedirectUrl(platformUrl, body.sessionToken) };
  } catch (e) {
    return { ok: false, error: `Configure platform failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}
