import { afterEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('VITE_OT360_API_URL', 'https://api.example.test/api');

const { login } = await import('./auth');
const { getCities, getCountries, getStates } = await import('./geo');
const { isUnauthorized } = await import('./ot360');
const { getTimeZones } = await import('./timezones');

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

const reply = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValueOnce(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );

afterEach(() => fetchMock.mockReset());

describe('OneTeam360 API', () => {
  it('logs in with email and password and maps the session', async () => {
    reply({
      status: 'success',
      message: 'ok',
      data: {
        token: 'jwt',
        expiryTime: '1d',
        user: { user_id: 7, first_name: 'Ana', last_name: 'Diaz', email: 'ana@acme.test' },
      },
    });
    const session = await login('ana@acme.test', 'secret');
    expect(session).toEqual({
      token: 'jwt',
      user: { platformId: 7, firstName: 'Ana', lastName: 'Diaz', email: 'ana@acme.test' },
    });
    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(url.toString()).toBe('https://api.example.test/api/v1/authentication/login');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ email: 'ana@acme.test', password: 'secret' });
  });

  it('rejects with the backend message on an error envelope (HTTP 200)', async () => {
    reply({ status: 'error', message: 'Invalid email or password' });
    await expect(login('ana@acme.test', 'nope')).rejects.toThrow('Invalid email or password');
  });

  it('fetches the geo catalogs with the bearer token', async () => {
    reply({ status: 'success', message: '', data: [{ country_id: 1, name: 'Mexico', country_code: 'MX' }] });
    reply({ status: 'success', message: '', data: [{ state_id: 9, name: 'Jalisco', state_code: 'JA' }] });
    reply({ status: 'success', message: '', data: [{ city_id: 90, name: 'Guadalajara' }] });

    expect(await getCountries('t')).toEqual([{ id: 1, name: 'Mexico' }]);
    expect(await getStates(1, 't')).toEqual([{ id: 9, name: 'Jalisco' }]);
    expect(await getCities(9, 't')).toEqual([{ id: 90, name: 'Guadalajara' }]);

    const calls = fetchMock.mock.calls as [URL, RequestInit][];
    expect(calls.map(([u]) => u.toString())).toEqual([
      'https://api.example.test/api/v1/master/country',
      'https://api.example.test/api/v1/master/state/1',
      'https://api.example.test/api/v1/master/city/9',
    ]);
    expect((calls[0][1].headers as Record<string, string>).Authorization).toBe('Bearer t');
  });

  it('fetches the time zone catalog and keeps the name as the value', async () => {
    reply({
      status: 'success',
      message: 'ok',
      data: [{ time_zone_id: 1, name: 'UTC – 08:00 Pacific Time', display_name: 'Universal Time (UTC)' }],
    });
    await expect(getTimeZones('jwt')).resolves.toEqual([
      { id: 1, name: 'UTC – 08:00 Pacific Time', label: 'Universal Time (UTC)' },
    ]);
    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(url.toString()).toBe('https://api.example.test/api/v1/payment/time-zone');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer jwt');
  });

  it('flags a 401 as unauthorized', async () => {
    reply({ status: 'error', message: 'jwt expired' }, 401);
    const err = await getCountries('old').catch((e: unknown) => e);
    expect(isUnauthorized(err)).toBe(true);
  });
});
