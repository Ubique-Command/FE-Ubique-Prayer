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
  heartCount?: number;
  hasPrayed?: boolean;
  answer?: string;
  updates?: { type: 'answer' | 'note'; text: string; date: string }[];
}
