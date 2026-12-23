import { describe, expect, it } from 'vitest';
import { buildStepRequests, buildUpsertPayload } from './payloads';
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
      data: {
        name: 'Shift lead',
        description: '',
        dashboard: 'Manager',
        trackPendingInteractions: true,
        permissionIds: [1, 2],
      },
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
    expect(req.body).toMatchObject({
      time_zone: 'UTC – 08:00 Pacific Time',
      date_format: 'MM/DD/YYYY',
      time_format: 'HH:mm A',
    });
  });

  it('upsert payload holds every onboarding step by default, or only the steps asked for', () => {
    const d = createInitialData();
    d.selectedFeatureIds = [15, 24];
    d.stepState.configurations = { completedAt: '2026-12-21T00:00:00.000Z', completedBy: 'user-admin' };
    const all = buildUpsertPayload(d, 'configurations');
    expect(all.trigger).toEqual({
      type: 'step_completed',
      stepId: 'configurations',
      completedById: 48213,
      at: '2026-12-21T00:00:00.000Z',
    });
    expect(all.steps.map((s) => s.stepId)).toEqual([
      'configurations',
      'locations',
      'jobTypes',
      'roles',
      'levelsFactors',
      'announcements',
    ]);
    expect(all.steps[0]).toMatchObject({
      status: 'completed',
      completedById: 48213,
      items: [{ resource: '/api/v1/payment/update-account/:account_configuration_id' }],
    });
    expect(all.steps[1]).toMatchObject({
      status: 'available',
      completedAt: null,
      completedById: null,
      items: [],
    });

    const one = buildUpsertPayload(d, 'configurations', ['configurations']);
    expect(one.steps.map((s) => s.stepId)).toEqual(['configurations']);
  });
});
