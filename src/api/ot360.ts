/**
 * Client for the OneTeam360 platform API (the same backend the OT360 app talks to).
 *
 * Env: VITE_OT360_API_URL (required), the API base, same value as the OT360 app's VITE_API_URL,
 * set in .env.local (git-ignored) or the deploy's environment.
 *
 * Every endpoint answers with the envelope { status, message, data }, usually with HTTP 200 even on
 * failure (`status: 'error'`), so the status has to be checked as well as the HTTP code.
 */

const rawBase = (import.meta.env.VITE_OT360_API_URL as string | undefined)?.trim() || undefined;
const baseUrl = rawBase ? (rawBase.endsWith('/') ? rawBase : `${rawBase}/`) : undefined;

export class Ot360ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status; 401 means the session token is missing, invalid or expired. */
    readonly httpStatus?: number,
  ) {
    super(message);
    this.name = 'Ot360ApiError';
  }
}

export const isUnauthorized = (e: unknown) => e instanceof Ot360ApiError && e.httpStatus === 401;

interface Envelope<T> {
  status: 'success' | 'error' | 'warn' | 'info' | '';
  message: string;
  data?: T;
}

/** Sends a request to `path` (relative to the API base, e.g. `v1/master/country`) and unwraps `data`. */
export async function ot360Request<T>(
  path: string,
  { method = 'GET', body, token }: { method?: 'GET' | 'POST'; body?: unknown; token?: string } = {},
): Promise<T> {
  if (!baseUrl) throw new Ot360ApiError('VITE_OT360_API_URL is not set.');

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(new URL(path, baseUrl), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw new Ot360ApiError(`Could not reach OneTeam360: ${e instanceof Error ? e.message : String(e)}`);
  }

  const envelope = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (res.status === 401) throw new Ot360ApiError('Your session has expired. Sign in again.', 401);
  if (!res.ok)
    throw new Ot360ApiError(
      envelope?.message || `Request failed (${res.status} ${res.statusText}).`,
      res.status,
    );
  if (!envelope || envelope.status !== 'success')
    throw new Ot360ApiError(envelope?.message || 'Unexpected response from OneTeam360.', res.status);
  return envelope.data as T;
}
