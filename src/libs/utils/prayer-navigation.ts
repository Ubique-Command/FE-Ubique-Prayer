import type { PrayerGroup, PrayerNavigationRole } from '@/types/prayerApi';

export type PrayerFeedTab = 'group' | 'intercession' | 'prayed';
export function prayerFeedTabs(role: PrayerNavigationRole | undefined, team: boolean, canViewIntercession = false) {
  const tabs: { id: PrayerFeedTab; label: string }[] = [
    { id: 'group', label: role === 'CLERGY' ? (team ? '사역팀' : '셀') : team ? '우리 팀' : '우리 셀' },
  ];
  if (canViewIntercession || role === 'INTERCESSOR' || role === 'CLERGY') tabs.push({ id: 'intercession', label: '중보기도' });
  tabs.push({ id: 'prayed', label: '내가 기도한' });
  return tabs;
}
export function prayerFeedGroups(role: PrayerNavigationRole | undefined, groups: PrayerGroup[]) {
  const sorted = [...groups].sort((a, b) => Number(a.type === 'MINISTRY') - Number(b.type === 'MINISTRY'));
  const rows = sorted.map(group => ({ id: String(group.id), name: group.name, type: group.type }));
  return role === 'CLERGY' ? [{ id: 'cells', name: '전체 셀', type: 'CELL' }, ...rows.filter(group => group.type !== 'MINISTRY'),
    { id: 'teams', name: '전체 사역팀', type: 'MINISTRY' }, ...rows.filter(group => group.type === 'MINISTRY')] : rows;
}
