import { describe, expect, it } from 'vitest';
import { buildStepRequests } from './payloads';
import { createInitialData, refId } from './state';

describe('payloads', () => {
  it('maps seed ids to platform ids and keeps temp ids for new records', () => {
    expect(refId('seed-role-2')).toBe(2);
    expect(refId('locations-abc')).toBe('locations-abc');
  });

  it('only sends records created during onboarding', () => {
    const d = createInitialData();
    expect(buildStepRequests(d, 'roles')).toEqual([]);
    d.records.roles.push({
      id: 'roles-x',
      origin: 'onboarding',
      createdBy: 'user-admin',
      createdAt: '',
      data: { name: 'Shift lead', description: '', dashboard: 'Manager', trackPendingInteractions: true, permissionIds: [1, 2] },
    });
    expect(buildStepRequests(d, 'roles')).toEqual([
      {
        method: 'POST',
        path: '/api/v1/master/role',
        body: {
          temp_id: 'roles-x',
          name: 'Shift lead',
          description: '',
          dashboard: 'Manager',
          track_pending_interactions: true,
          permissions_ids: [1, 2],
          page: 'add',
        },
      },
    ]);
  });

  it('configuration sends the code→value map with time_format', () => {
    const [req] = buildStepRequests(createInitialData(), 'configurations');
    expect(req.body).toMatchObject({ time_zone: 'UTC', date_format: 'MM/DD/YYYY', time_format: 'HH:mm A' });
  });
});
