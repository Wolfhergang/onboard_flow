import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import { SelectField, TextField } from '@/components/form/fields';
import { locationSchema } from '@/domain/schemas';
import { GEO } from '@/domain/seed/static';
import type { LocationData } from '@/domain/types';
import { useLocationOptions } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

const countryName = (d: LocationData) => GEO.find((c) => c.id === d.countryId);

export const emptyLocation = (): LocationData => ({
  name: '',
  parentLocationId: '',
  description: '',
  address1: '',
  address2: '',
  countryId: '' as unknown as number,
  stateId: '' as unknown as number,
  cityId: '' as unknown as number,
  zip: '',
});

export function LocationsStep() {
  const locationOptions = useLocationOptions();
  const nameOf = (id: string) => locationOptions.find((o) => o.value === id)?.label ?? '—';
  return (
    <EntitySection
      entity="locations"
      title="Locations"
      singular="Location"
      description="Every team member, report and competition is tied to one or more locations."
      defaults={emptyLocation}
      validate={uniqueName((d: LocationData) => d.name)}
      columns={[
        { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.data.name}</span> },
        {
          key: 'parent',
          header: 'Parent',
          render: (r) => (r.data.parentLocationId ? nameOf(r.data.parentLocationId) : '—'),
        },
        {
          key: 'place',
          header: 'City',
          render: (r) => {
            const c = countryName(r.data);
            const s = c?.states.find((x) => x.id === r.data.stateId);
            const city = s?.cities.find((x) => x.id === r.data.cityId);
            return [city?.name, s?.name, c?.name].filter(Boolean).join(', ');
          },
        },
        { key: 'zip', header: 'Zip', render: (r) => r.data.zip },
      ]}
      renderForm={({ recordId, ...p }) => (
        <EntityForm<LocationData> schema={locationSchema} {...p}>
          {(form) => {
            const countryId = form.watch('countryId');
            const stateId = form.watch('stateId');
            const states = GEO.find((c) => c.id === Number(countryId))?.states ?? [];
            const cities = states.find((s) => s.id === Number(stateId))?.cities ?? [];
            return (
              <>
                <FormGrid>
                  <TextField name="name" label="Name" required maxLength={55} />
                  <SelectField
                    name="parentLocationId"
                    label="Parent location"
                    placeholder="None"
                    options={locationOptions.filter((o) => o.value !== recordId)}
                  />
                </FormGrid>
                <TextField name="description" label="Internal description" maxLength={155} />
                <FormGrid>
                  <TextField name="address1" label="Address 1" maxLength={100} />
                  <TextField name="address2" label="Address 2" maxLength={100} />
                </FormGrid>
                <FormGrid>
                  <SelectField
                    name="countryId"
                    label="Country"
                    required
                    numeric
                    options={GEO.map((c) => ({ value: c.id, label: c.name }))}
                    onValueChange={() => {
                      form.setValue('stateId', '' as unknown as number);
                      form.setValue('cityId', '' as unknown as number);
                    }}
                  />
                  <SelectField
                    name="stateId"
                    label="State"
                    required
                    numeric
                    disabled={!states.length}
                    options={states.map((s) => ({ value: s.id, label: s.name }))}
                    onValueChange={() => form.setValue('cityId', '' as unknown as number)}
                  />
                  <SelectField
                    name="cityId"
                    label="City"
                    required
                    numeric
                    disabled={!cities.length}
                    options={cities.map((c) => ({ value: c.id, label: c.name }))}
                  />
                  <TextField name="zip" label="Zip" required maxLength={9} />
                </FormGrid>
              </>
            );
          }}
        </EntityForm>
      )}
    />
  );
}
