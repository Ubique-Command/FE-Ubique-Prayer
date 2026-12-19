import type { PrayerCellMember, PrayerCellSummary, PrayerOptions, PrayerViewer } from '@/types/prayerApi';

// TODO(REMOVE_AFTER_BE_ROLE_API): temporary frontend-only permission preview.
// Delete this file and the provider checkbox once backend role/cell APIs are finalized.
// Synthetic display data is never sent to BE and never grants API permissions.
// Every entry point is gated by NODE_ENV so production always uses the server role.
export function developmentPrayerViewer(role: string, userId: number): PrayerViewer | undefined {
  if (process.env.NODE_ENV !== 'development') return undefined;
  const roles = { member: 'MEMBER', author: 'MEMBER', leader: 'CELL_LEADER', assistant: 'CELL_LEADER', intercessor: 'INTERCESSOR', clergy: 'CLERGY' } as const;
  const names: Record<string, string> = { member: '미리보기 셀원', author: '미리보기 작성자', leader: '미리보기 셀리더', assistant: '미리보기 부리더', intercessor: '미리보기 중보기도팀', clergy: '미리보기 사역자' };
  return { userId, name: names[role] ?? '미리보기 계정', navigationRole: roles[role as keyof typeof roles] ?? 'MEMBER', canViewIntercession: role === 'intercessor' || role === 'clergy' };
}

export function developmentPrayerOptions(viewer: PrayerViewer): PrayerOptions | undefined {
  if (process.env.NODE_ENV !== 'development') return undefined;
  return { viewer, categories: [], terms: ['SHORT', 'MEDIUM', 'LONG'], visibilities: ['PRIVATE'], intercessionAvailable: false,
    groups: viewer.navigationRole === 'CLERGY' ? [] : [{ id: -1, name: '예시 셀', type: 'CELL' }] };
}

export function developmentCells(viewer: PrayerViewer): PrayerCellSummary[] {
  if (process.env.NODE_ENV !== 'development') return [];
  const cells = [
    { id: -1, name: '예시 1셀', members: 3, prayers: 5, prayedThisWeek: 3, answered: 1 },
    { id: -2, name: '예시 2셀', members: 3, prayers: 4, prayedThisWeek: 2, answered: 1 },
  ];
  return viewer.navigationRole === 'CLERGY' ? cells : viewer.navigationRole === 'CELL_LEADER' ? cells.slice(0, 1) : [];
}

export function developmentCellMembers(viewer: PrayerViewer): PrayerCellMember[] {
  if (process.env.NODE_ENV !== 'development') return [];
  return [
    { userId: viewer.navigationRole === 'CLERGY' ? -12 : viewer.userId, name: viewer.navigationRole === 'CLERGY' ? '예시 셀리더' : viewer.name, role: viewer.name === '미리보기 부리더' ? 'CELL_ASSISTANT' : 'CELL_LEADER', prayers: 2 },
    { userId: -10, name: '예시 셀원 하나', role: 'MEMBER', prayers: 2 },
    { userId: -11, name: '예시 셀원 둘', role: 'MEMBER', prayers: 1 },
  ];
}
