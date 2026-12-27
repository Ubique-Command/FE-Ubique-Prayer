import type { PrayerGroup, PrayerListParams, PrayerViewer } from '@/types/prayerApi';

interface FeedChip {
  id: string;
  name: string;
  options?: PrayerGroup[];
}

export function prayerFeedFilter(viewer: PrayerViewer | undefined, groups: PrayerGroup[], selection: string) {
  const cells = groups.filter(group => group.type === 'CELL' || group.type === 'NEWCOMER');
  const teams = groups.filter(group => group.type === 'MINISTRY');
  const clergy = viewer?.navigationRole === 'CLERGY';
  const all: FeedChip = { id: '', name: '전체' };
  const chips: FeedChip[] = [all];

  if (clergy) {
    chips.push({ id: 'cells', name: '전체 셀', options: cells }, { id: 'teams', name: '사역팀', options: teams });
  } else {
    for (const cell of cells) chips.push({ id: String(cell.id), name: cells.length === 1 ? '우리 셀' : cell.name });
  }
  if (clergy || viewer?.canViewIntercession || viewer?.navigationRole === 'INTERCESSOR') {
    chips.push({ id: 'intercession', name: '중보기도함' });
  }
  if (!clergy) {
    for (const team of teams) chips.push({ id: String(team.id), name: team.name });
  }

  // Resolve a saved unit against the current memberships, including a cell opened from the clergy dashboard.
  const unit = groups.find(group => String(group.id) === selection);
  const active = chips.find(chip => chip.id === selection || (unit && chip.options?.includes(unit))) ?? all;
  const params: Pick<PrayerListParams, 'scope' | 'unitId' | 'groupType'> = {};
  if (active.id === 'intercession') {
    params.scope = 'INTERCESSION';
  } else if (active !== all) {
    params.scope = 'GROUP';
    if (unit && unit.id > 0) params.unitId = unit.id;
    else if (active.id === 'cells') params.groupType = 'CELL';
    else if (active.id === 'teams') params.groupType = 'MINISTRY';
  }
  return { chips, active, params };
}

export type PrayerFeedFilter = ReturnType<typeof prayerFeedFilter>;
