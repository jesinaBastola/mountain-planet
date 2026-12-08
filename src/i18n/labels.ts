/** Translation keys for values that come from the data files (tour categories, difficulty, regions). */
import type { Category, Difficulty } from '../data/tours';
import type { Area } from '../data/destinations';
import type { Key } from './locales/en';

export const catKey = (c: Category | 'All'): Key =>
  c === 'Peak Climbing' ? 'cat.PeakClimbing' : c === 'Heli Tours' ? 'cat.HeliTours' : (`cat.${c}` as Key);
export const diffKey = (d: Difficulty): Key => `diff.${d}` as Key;
export const areaKey = (a: Area): Key => `area.${a}` as Key;

/** "1 day" / "{n} days" in the current language. */
export const daysLabel = (t: (k: Key, v?: Record<string, string | number>) => string, n: number) =>
  n === 1 ? t('common.day') : t('common.days', { n });
