import type { ApiPost, ApiUpdate, ApiVisibility, PrayerWrite } from '@/types/prayerApi';
import type { PrayerPost } from '@/types/prayerPost';
import type { PrayerCreateValues, PrayerVisibility, SavedPrayer } from '@/types/prayerCreate';

export const visibilityCodes = { private: 'PRIVATE', leaders: 'UNIT_LEADERS', cell: 'UNIT_MEMBERS', intercession: 'INTERCESSION' } as const;
export const termCodes = { short: 'SHORT', medium: 'MEDIUM', long: 'LONG' } as const;
export const visibilityLabels: Record<ApiVisibility, string> = { PRIVATE: '나만 보기', UNIT_LEADERS: '리더·부리더', UNIT_MEMBERS: '그룹', INTERCESSION: '중보기도팀' };
export function toPrayerPost(post: ApiPost, updates: ApiUpdate[] = []): PrayerPost {
  const lastAnswer = [...updates].reverse().find(update => update.type === 'ANSWER');
  return {
    ...post, id: String(post.id), author: post.author.name, color: '#805abb',
    term: { SHORT: '단기', MEDIUM: '중기', LONG: '장기' }[post.term],
    categories: post.categories.map(category => category === '기타' && post.otherCategory ? `기타 · ${post.otherCategory}` : category),
    answer: lastAnswer?.content ?? (post.status === 'ANSWERED' ? '응답이 등록됐어요. 상세에서 확인해보세요.' : undefined),
    updates: updates.map(update => ({ type: update.type === 'ANSWER' ? 'answer' : 'note', text: update.content, date: update.createdAt })),
  };
}
export function toSavedPrayer(post: ApiPost): SavedPrayer {
  const visibility = (Object.keys(visibilityCodes) as PrayerVisibility[]).find(key => visibilityCodes[key] === post.visibility)!;
  return {
    id: String(post.id), createdAt: post.createdAt, updatedAt: post.updatedAt, version: post.version, groupName: post.group,
    values: { title: post.title, body: post.body, categories: post.categories, otherCategory: post.otherCategory,
      term: post.term === 'SHORT' ? 'short' : post.term === 'MEDIUM' ? 'medium' : 'long', visibility,
      group: post.targetUnitId === null ? '' : String(post.targetUnitId) },
  };
}
export function toPrayerWrite(values: PrayerCreateValues, existing?: SavedPrayer, confirmed = false): PrayerWrite {
  return {
    title: values.title, body: values.body, categories: values.categories,
    otherCategory: values.categories.includes('기타') ? values.otherCategory : '',
    term: termCodes[values.term], visibility: visibilityCodes[values.visibility],
    targetUnitId: values.visibility === 'cell' || values.visibility === 'leaders' ? Number(values.group) : null,
    version: existing?.version, confirmAudienceExpansion: confirmed,
  };
}
