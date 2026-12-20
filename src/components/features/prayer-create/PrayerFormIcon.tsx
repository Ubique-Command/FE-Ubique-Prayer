type IconName = 'close' | 'check' | 'calendar' | 'eye' | 'lock' | 'people' | 'leaders' | 'pray';
const paths: Record<IconName, string> = {
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm5 12 4 4L19 6',
  calendar: 'M5 5h14v16H5V5Zm3-3v6m8-6v6M5 10h14',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  lock: 'M6 10h12v11H6V10Zm3 0V6a3 3 0 0 1 6 0v4',
  people: 'M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 21v-2a7 7 0 0 1 14 0v2M19 4a3 3 0 0 1 0 6m2 11v-2a8 8 0 0 0-2-5',
  leaders: 'm12 3 3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1 3-5Z',
  pray: 'm3 19 4-4 3-9a2 2 0 0 1 2-2v11l-5 6m14-2-4-4-3-9a2 2 0 0 0-2-2v11l5 6',
};
export function PrayerFormIcon({ name }: { name: IconName }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
