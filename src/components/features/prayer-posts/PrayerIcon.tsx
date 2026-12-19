import type { CSSProperties } from 'react';
type Name = 'mail' | 'home' | 'book' | 'user' | 'pen' | 'filter' | 'down' | 'right' | 'check' | 'lock' | 'pray' | 'people' | 'chart';
const paths: Record<Name, string> = {
  mail: 'M3 5h18v14H3V5Zm0 0 9 8 9-8',
  people: 'M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 21v-2a7 7 0 0 1 14 0v2M19 4a3 3 0 0 1 0 6m2 11v-2a8 8 0 0 0-2-5',
  chart: 'M4 3v18h17M8 17v-5m5 5V7m5 10V4',
  home: 'm3 10 9-7 9 7v10H3V10Zm6 10v-7h6v7',
  book: 'M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4V4Zm8 1v15',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
  pen: 'm15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14v6Z',
  filter: 'M4 7h16M4 17h16M8 4v6m8 4v6', down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6',
  check: 'm5 12 4 4L19 6', lock: 'M6 10h12v11H6V10Zm3 0V6a3 3 0 0 1 6 0v4',
  pray: 'm3 19 4-4 3-9a2 2 0 0 1 2-2v11l-5 6m14-2-4-4-3-9a2 2 0 0 0-2-2v11l5 6',
};
export function PrayerIcon({ name, style }: { name: Name; style?: CSSProperties }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={paths[name]} /></svg>;
}
