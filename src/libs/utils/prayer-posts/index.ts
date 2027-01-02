import type {
  ApiPost,
  ApiTerm,
  Share,
  PrayerWrite,
  PrayerOptions,
  PrayerGroup,
  PrayerListParams,
  Member,
} from '@/types/prayerApi';
export const terms: Record<ApiTerm, string> = {
  WEEK: '1주',
  TWO_WEEKS: '2주',
  MONTH: '1달',
  SHORT: '단기 2달',
  MEDIUM: '중기 6달',
  LONG: '장기 1년',
};
export const termKeys = Object.keys(terms) as ApiTerm[];
export function getKstDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
export function stamp(value: string) {
  const date = new Date(Date.parse(value) + 9 * 3600_000).toISOString();
  return date.slice(5, 10).replace('-', '.') + ' ' + date.slice(11, 16);
}
export function countdown(post: ApiPost) {
  return post.daysRemaining < 0
    ? '기간 종료'
    : post.daysRemaining === 0
      ? 'D-day'
      : 'D-' + post.daysRemaining;
}
export const isCell = (g: PrayerGroup) => ['CELL', 'NEWCOMER'].includes(g.type);
export function categoryTitle(post: ApiPost) {
  return post.categories
    .map((c) => (c === '기타' && post.otherCategory ? post.otherCategory : c))
    .join(' · ');
}
export function memberRows(members: Member[]) {
  return [...members]
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    .map((m, index) => ({
      ...m,
      key: m.userId === null ? 'roster-' + index : 'user-' + m.userId,
    }));
}
export function homeGroups(options: PrayerOptions): [Group, string][] {
  const chips: [Group, string][] = [['all', '전체']];
  if (options.viewer.navigationRole === 'CLERGY') chips.push(['cells', '전체 셀'], ['teams', '사역팀']);
  else {
    const cells = options.groups.filter(isCell);
    const teams = options.groups.filter(
      (g) => !isCell(g) && g.type !== 'INTERCESSION' && g.name !== '중보기도팀',
    );
    cells.forEach((g, i) => chips.push([g.id, i === 0 ? '우리 셀' : g.name]));
    if (!cells.length) chips.push(['noCell', '우리 셀']);
    teams.forEach((g) => chips.push([g.id, g.name]));
    if (!teams.length) chips.push(['noTeams', '사역팀']);
  }
  if (options.viewer.canViewIntercession) chips.push(['intercession', '중보기도함']);
  return chips;
}
export type Tab = 'home' | 'box' | 'my';
export type Box = 'mine' | 'prayed';
export type Group = 'all' | 'intercession' | 'cells' | 'teams' | 'noTeams' | 'noCell' | number;
export type Filters = { categories: string[]; term?: ApiTerm };
export type Selection = {
  tab: Tab;
  box: Box;
  hide: Record<Box, boolean>;
  group: Group;
  selectedUnit?: number;
  byMember: boolean;
  filters: Filters;
};
export function listParams(s: Selection): PrayerListParams {
  if (s.tab === 'box')
    return {
      ...(s.box === 'mine' ? { mine: true } : { onlyPrayed: true }),
      status: s.hide[s.box] ? 'OPEN' : undefined,
    };
  if (s.group === 'all') return s.filters;
  if (s.group === 'intercession') return { ...s.filters, scope: 'INTERCESSION' };
  const unitId = typeof s.group === 'number' ? s.group : s.selectedUnit;
  return {
    ...s.filters,
    unitId,
    scope: s.byMember && unitId ? 'MEMBERS' : 'GROUP',
    groupType: s.group === 'cells' ? 'CELL' : s.group === 'teams' ? 'MINISTRY' : undefined,
  };
}
export const privateShare: Share = { visibility: 'PRIVATE', unitId: null };
export const clergyShare: Share = { visibility: 'CLERGY', unitId: null };
export function defaultForm(o: PrayerOptions): PrayerWrite {
  const cell = o.viewer.navigationRole === 'CLERGY' ? undefined : o.groups.find(isCell);
  return {
    categories: [],
    title: '',
    body: '',
    term: 'WEEK',
    otherCategory: '',
    shares: cell ? [{ unitId: cell.id, visibility: 'UNIT_MEMBERS' }] : [clergyShare],
  };
}
export function fromPost(p: ApiPost): PrayerWrite {
  return {
    title: p.title,
    body: p.body,
    term: p.term,
    categories: p.categories,
    otherCategory: p.otherCategory,
    shares: p.shares,
  };
}
export function toggleShare(shares: Share[], target: Share) {
  const selected = shares.some((s) => s.visibility === target.visibility && s.unitId === target.unitId);
  const remaining = shares.filter(
    (s) =>
      s.visibility !== 'CLERGY' &&
      s.visibility !== 'PRIVATE' &&
      (target.visibility === 'INTERCESSION' ? s.visibility !== 'INTERCESSION' : s.unitId !== target.unitId),
  );
  if (!selected) remaining.push(target);
  return remaining.length ? remaining : [clergyShare];
}
export function validWrite(form: PrayerWrite) {
  return (
    !!form.title.trim() &&
    form.title.length <= 40 &&
    form.body.length <= 1000 &&
    form.categories.length > 0 &&
    (!form.categories.includes('기타') || (!!form.otherCategory.trim() && form.otherCategory.length <= 40)) &&
    form.shares.length > 0
  );
}
export function bothNotices<T>(items: T[], updates: boolean, encouragements: boolean) {
  const result: Array<T | 'updates' | 'encouragements'> = [...items];
  if (updates) result.splice(3, 0, 'updates');
  if (encouragements) result.splice(7, 0, 'encouragements');
  return result;
}
