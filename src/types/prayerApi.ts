export type ApiVisibility = 'PRIVATE' | 'UNIT_LEADERS' | 'UNIT_MEMBERS' | 'INTERCESSION';
export type ApiTerm = 'SHORT' | 'MEDIUM' | 'LONG';
export interface PrayerGroup { id: number; name: string; type: string }
export type PrayerNavigationRole = 'MEMBER' | 'CELL_LEADER' | 'INTERCESSOR' | 'CLERGY';
export interface PrayerViewer { userId: number; name: string; navigationRole: PrayerNavigationRole; canViewIntercession?: boolean }
export interface PrayerCellSummary { id: number; name: string; members: number; prayers: number; prayedThisWeek: number; answered: number }
export interface PrayerCellMember { userId: number; name: string; role: string; prayers: number }
export interface PrayerOptions {
  categories: string[]; terms: ApiTerm[]; visibilities: ApiVisibility[];
  groups: PrayerGroup[]; intercessionAvailable: boolean; viewer: PrayerViewer; feedGroups?: PrayerGroup[];
}
export interface ApiPost {
  id: number; title: string; body: string; categories: string[]; otherCategory: string;
  term: ApiTerm; visibility: ApiVisibility; targetUnitId: number | null; group: string;
  status: 'OPEN' | 'ANSWERED' | 'DELETED'; author: { id: number; name: string };
  isMine: boolean; createdAt: string; updatedAt: string; endsOn: string; daysRemaining: number;
  prayerCount: number; hasPrayed: boolean; prayedToday: boolean; heartCount: number | null; version: number;
}
export interface ApiUpdate { id: number; type: 'ANSWER' | 'NOTE'; content: string; createdAt: string }
export interface PrayerDetail { post: ApiPost; updates: ApiUpdate[] }
export interface ApiPage<T> { items: T[]; total: number; page: number; size: number }
export interface PrayerListParams {
  scope?: 'GROUP' | 'INTERCESSION'; groupType?: 'CELL' | 'MINISTRY'; status?: 'OPEN' | 'ANSWERED';
  unitId?: number; categories?: string[]; term?: ApiTerm; onlyPrayed?: boolean; mine?: boolean;
}
export interface PrayerWrite {
  title: string; body: string; categories: string[]; otherCategory: string; term: ApiTerm;
  visibility: ApiVisibility; targetUnitId: number | null; version?: number; confirmAudienceExpansion: boolean;
}
export interface PrayerHeart { id: number; sender: { id: number; name: string }; group: string; message: string; createdAt: string }
export interface PrayerReaction { added: boolean; prayedToday: boolean; prayerCount: number; prayedOn: string }
export interface AnswerNews { count: number; items: ApiPost[] }
