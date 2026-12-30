'use client';

export {
  readPrefs,
  writePrefs,
  type PrefCurrency as PrefsCurrency,
  type PrefHub as PrefsHub,
  type PrefIntent,
  type TivelaPrefs
} from '@/components/layout/prefs';

import { readPrefs, writePrefs, type TivelaPrefs } from '@/components/layout/prefs';

export type PrefsIntent = TivelaPrefs['intent'];

export function toggleZoneShortlist(slug: string): TivelaPrefs {
  const current = readPrefs();
  const shortlist = current.shortlist.includes(slug)
    ? current.shortlist.filter((item) => item !== slug)
    : [...current.shortlist, slug];
  return writePrefs({ shortlist });
}
