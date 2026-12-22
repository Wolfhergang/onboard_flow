import type { Option } from './inputs';

/** Case-insensitive "contains" match on the label (SearchSelect, MultiSelect). */
export const filterOptions = (options: Option[], query: string) => {
  const q = query.trim().toLowerCase();
  return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
};
