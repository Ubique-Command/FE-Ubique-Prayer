export type Visibility =
  | 'PRIVATE'
  | 'CLERGY'
  | 'UNIT_LEADERS'
  | 'UNIT_MEMBERS'
  | 'INTERCESSION';

export type ApiTerm =
  | 'WEEK'
  | 'TWO_WEEKS'
  | 'MONTH'
  | 'SHORT'
  | 'MEDIUM'
  | 'LONG';

export type UpdateType = 'ANSWER' | 'NOTE';

export interface PrayerGroup {
  id: number;
  name: string;
  type: string;
}

export interface Author {
  id: number;
  name: string;
}

export interface PrayerViewer {
  userId: number;
  name: string;
  navigationRole:
    | 'MEMBER'
    | 'CELL_LEADER'
    | 'INTERCESSOR'
    | 'CLERGY';
  canViewIntercession: boolean;
}

export interface PrayerOptions {
  categories: string[];
  terms: ApiTerm[];
  visibilities: Visibility[];
  groups: PrayerGroup[];
  feedGroups: PrayerGroup[];
  viewer: PrayerViewer;
  intercessionAvailable: boolean;
}

export interface Share {
  visibility: Visibility;
  unitId: number | null;
}

// 작성 및 조회 공통 필드
export interface PrayerContent {
  title: string;
  body: string;
  categories: string[];
  otherCategory: string;
  term: ApiTerm;
}

// 작성 및 수정 Request DTO
export interface PrayerWrite extends PrayerContent {
  shares: Share[];
  version?: number;
  confirmAudienceExpansion?: boolean;
}

// 기도제목 조회 Response DTO
export interface ApiPost extends PrayerContent {
  id: number;
  visibility: Visibility;
  targetUnitId: number | null;
  group: string;
  status: 'OPEN' | 'ANSWERED';
  author: Author;
  isMine: boolean;
  createdAt: string;
  updatedAt: string;
  endsOn: string;
  daysRemaining: number;
  prayerCount: number;
  hasPrayed: boolean;
  prayedToday: boolean;
  heartCount: number | null;
  version: number;
  participantCount: number;
  unread: boolean;
  shares: Share[];
}

// 기도제목 댓글 Response DTO
export interface PrayerComment {
  id: number;
  author: Author;
  affiliation: string;
  content: string;
  createdAt: string;
  requester: boolean;
}

// 기도 응답 및 근황 Response DTO
export interface PrayerUpdate {
  id: number;
  type: UpdateType;
  content: string;
  createdAt: string;
}

// 백엔드 상세 조회 Response DTO
export interface PrayerDetailResponse {
  post: ApiPost;
  updates: PrayerUpdate[];
  comments: PrayerComment[];
}

// 프론트엔드 상세 조회 모델
export interface PrayerDetail {
  post: ApiPost;
  updates: PrayerUpdate[];
  comments: PrayerComment[];
}

// 페이지네이션 공통 Response DTO
export interface ApiPage<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

// 기도제목 목록 조회 Request Params
export interface PrayerListParams {
  scope?: 'GROUP' | 'INTERCESSION' | 'MEMBERS';
  groupType?: 'CELL' | 'MINISTRY';
  status?: 'OPEN';
  authorId?: number;
  unitId?: number;
  categories?: string[];
  term?: ApiTerm;
  onlyPrayed?: boolean;
  mine?: boolean;
}

export interface Member {
  userId: number | null;
  name: string;
  prayerCount: number;
}

export interface Notices {
  updates: boolean;
  encouragements: boolean;
}

// 기도하기 Response DTO
export interface PrayerReaction {
  added: boolean;
  prayedToday: boolean;
  participantCount: number;
  prayerCount: number;
  prayedOn: string;
}