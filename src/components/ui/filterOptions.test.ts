import { describe, expect, it } from 'vitest';
import { filterOptions } from './filterOptions';

const opts = ['Calgary', 'Edmonton', 'Red Deer', 'St. Albert'].map((label, i) => ({ value: i + 1, label }));

describe('filterOptions', () => {
  it('returns every option for an empty or blank query', () => {
    expect(filterOptions(opts, '')).toEqual(opts);
    expect(filterOptions(opts, '   ')).toEqual(opts);
  });

  it('matches anywhere in the label, ignoring case', () => {
    expect(filterOptions(opts, 'ED').map((o) => o.label)).toEqual(['Edmonton', 'Red Deer']);
    expect(filterOptions(opts, ' alb ').map((o) => o.label)).toEqual(['St. Albert']);
  });

  it('returns nothing when no label matches', () => {
    expect(filterOptions(opts, 'xyz')).toEqual([]);
  });
});
