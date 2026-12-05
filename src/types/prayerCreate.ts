export type PrayerVisibility = 'private' | 'leaders' | 'cell' | 'intercession';
export type PrayerTerm = 'short' | 'medium' | 'long';

export interface PrayerCreateValues {
  title: string;
  body: string;
  categories: string[];
  otherCategory: string;
  term: PrayerTerm;
  visibility: PrayerVisibility;
  group: string;
}

export interface SavedPrayer {
  id: string;
  values: PrayerCreateValues;
  createdAt: string;
  updatedAt: string;
  version?: number;
  groupName?: string;
}
