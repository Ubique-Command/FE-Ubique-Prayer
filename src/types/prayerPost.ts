import type { ApiVisibility } from './prayerApi';
export interface PrayerPost {
  id: string;
  group: string;
  title: string;
  body: string;
  categories: string[];
  term: string;
  author: string;
  color: string;
  createdAt: string;
  prayerCount: number;
  isMine?: boolean;
  heartCount?: number | null;
  hasPrayed?: boolean;
  prayedToday?: boolean;
  visibility?: ApiVisibility;
  daysRemaining?: number;
  endsOn?: string;
  status?: string;
  version?: number;
  answer?: string;
  updates?: { type: 'answer' | 'note'; text: string; date: string }[];
}
