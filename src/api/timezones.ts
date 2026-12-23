import { ot360Request } from './ot360';

/** Time zone catalog, from the OneTeam360.Payment service (`CustomerController.getTimeZone`). Active rows only. */
const TIME_ZONES = 'v1/payment/time-zone';

export interface TimeZone {
  id: number;
  /** Stored as the account's `time_zone` configuration value. */
  name: string;
  /** Shown in the dropdown. */
  label: string;
}

/** GET v1/payment/time-zone */
export async function getTimeZones(token: string): Promise<TimeZone[]> {
  const rows = await ot360Request<{ time_zone_id: number; name: string; display_name: string }[]>(
    TIME_ZONES,
    {
      token,
    },
  );
  return (rows ?? []).map((r) => ({ id: r.time_zone_id, name: r.name, label: r.display_name }));
}
