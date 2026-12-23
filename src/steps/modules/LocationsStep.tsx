import type { UseFormReturn } from 'react-hook-form';
import { EntityForm, FormGrid } from '@/components/form/EntityForm';
import { SearchSelectField, SelectField, TextField } from '@/components/form/fields';
import { locationSchema } from '@/domain/schemas';
import type { LocationData } from '@/domain/types';
import { useCities, useCountries, useStates, type GeoList } from '@/store/catalogs';
import { useLocationOptions } from '@/store/hooks';
import { EntitySection, uniqueName } from '../EntitySection';

const geoOptions = (list: GeoList) => list.items.map((i) => ({ value: i.id, label: i.name }));
const nameIn = (list: GeoList, id: number) => list.items.find((i) => i.id === id)?.name;

/** Loading state and load error for a catalog select. */
const geoState = (list: GeoList) => ({
  loading: list.loading,
  hint: list.error ? `Couldn't load the list: ${list.error}` : undefined,
});

/** "City, State, Country", with names from the catalogs. */
function PlaceName({ data }: { data: LocationData }) {
  const countries = useCountries();
  const states = useStates(data.countryId);
  const cities = useCities(data.stateId);
  return (
    <>
      {[nameIn(cities, data.cityId), nameIn(states, data.stateId), nameIn(countries, data.countryId)]
        .filter(Boolean)
        .join(', ')}
    </>
  );
}

function PlaceFields({ form }: { form: UseFormReturn<LocationData> }) {
  const countries = useCountries();
  const states = useStates(form.watch('countryId'));
  const cities = useCities(form.watch('stateId'));
  return (
    <>
      <SearchSelectField
        name="countryId"
        label="Country"
        required
        {...geoState(countries)}
        disabled={!countries.items.length}
        options={geoOptions(countries)}
        onValueChange={() => {
          form.setValue('stateId', '' as unknown as number);
          form.setValue('cityId', '' as unknown as number);
        }}
      />
      <SearchSelectField
        name="stateId"
        label="State"
        required
        {...geoState(states)}
        disabled={!states.items.length}
        options={geoOptions(states)}
        onValueChange={() => form.setValue('cityId', '' as unknown as number)}
      />
      <SearchSelectField
        name="cityId"
        label="City"
        required
        {...geoState(cities)}
        disabled={!cities.items.length}
        options={geoOptions(cities)}
      />
    </>
  );
}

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
      description="Every team member and report is tied to one or more locations."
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
          render: (r) => <PlaceName data={r.data} />,
        },
        { key: 'zip', header: 'Zip', render: (r) => r.data.zip },
      ]}
      renderForm={({ recordId, ...p }) => (
        <EntityForm<LocationData> schema={locationSchema} {...p}>
          {(form) => (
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
                <PlaceFields form={form} />
                <TextField name="zip" label="Zip" required maxLength={9} />
              </FormGrid>
            </>
          )}
        </EntityForm>
      )}
    />
  );
}
