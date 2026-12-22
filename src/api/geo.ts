import { ot360Request } from './ot360';

/**
 * Country / state / city catalogs, from the OneTeam360.Master service (`CountryStatesController`).
 * Active rows only, sorted by name. All need the session token.
 */
const COUNTRIES = 'v1/master/country';
const STATES = 'v1/master/state';
const CITIES = 'v1/master/city';

export interface GeoItem {
  id: number;
  name: string;
}

/** GET v1/master/country */
export async function getCountries(token: string): Promise<GeoItem[]> {
  const rows = await ot360Request<{ country_id: number; name: string }[]>(COUNTRIES, { token });
  return (rows ?? []).map((r) => ({ id: r.country_id, name: r.name }));
}

/** GET v1/master/state/:countryId */
export async function getStates(countryId: number, token: string): Promise<GeoItem[]> {
  const rows = await ot360Request<{ state_id: number; name: string }[]>(`${STATES}/${countryId}`, { token });
  return (rows ?? []).map((r) => ({ id: r.state_id, name: r.name }));
}

/** GET v1/master/city/:stateId */
export async function getCities(stateId: number, token: string): Promise<GeoItem[]> {
  const rows = await ot360Request<{ city_id: number; name: string }[]>(`${CITIES}/${stateId}`, { token });
  return (rows ?? []).map((r) => ({ id: r.city_id, name: r.name }));
}
