import raw from './contact.json';

/** Contact form service options. Pricing buttons link to /contact?service=<value>. */
export const contactServices = [
  { value: 'short-edit', label: 'Short edit' },
  { value: 'video-edit', label: 'Video edit' },
  { value: 'mv-edit', label: 'MV edit' },
  { value: 'bundle-starter', label: 'Monthly bundle: Starter' },
  { value: 'bundle-growth', label: 'Monthly bundle: Growth' },
  { value: 'web-design', label: 'Creator Hub website' },
  { value: 'unsure', label: 'Not sure yet' },
] as const;

/** Older links used ?service=editing; it now means a short edit. */
export const serviceAliases: Record<string, string> = { editing: 'short-edit' };

export const guidelines = raw.guidelines;
