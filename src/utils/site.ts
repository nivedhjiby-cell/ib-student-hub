export const SITE_TITLE = 'IB Blueprint';
/** Number of people credited as builders. One source of truth so pages can't contradict each other. */
export const CREATOR_COUNT = 5;
export const SITE_DESCRIPTION =
  'Honest guides, free tools, and a points calculator for incoming and current IB Diploma students.';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix an internal path with the deployed base path (works locally and on GitHub Pages). */
export function withBase(path: string): string {
  return `${base}/${path.replace(/^\//, '')}`;
}

export const CATEGORIES = [
  'IB Survival',
  'Sciences',
  'Core: EE/TOK/CAS',
  'Study Tools',
] as const;

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
