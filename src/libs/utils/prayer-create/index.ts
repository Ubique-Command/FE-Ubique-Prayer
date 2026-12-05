import { z } from 'zod';
import type { PrayerCreateValues, PrayerVisibility, SavedPrayer } from '@/types/prayerCreate';

export const prayerCategories = ['건강', '가족', '재정', '진로·직장', '관계', '신앙', '기타'] as const;
export const prayerGroups = ['유비크 3셀', 'IT사역팀'] as const;
export const prayerTerms = [
  { value: 'short', label: '단기', description: '1~2개월', days: 60 },
  { value: 'medium', label: '중기', description: '6개월', days: 182 },
  { value: 'long', label: '장기', description: '1년 이상', days: 365 },
] as const;
export const prayerVisibilities = [
  { value: 'private', icon: '🔒', label: '나만 보기', description: '나만 볼 수 있어요' },
  { value: 'leaders', icon: '🧑‍🤝‍🧑', label: '셀리더, 팀리더만', description: '선택한 그룹의 리더·부리더 + 사역자' },
  { value: 'cell', icon: '👥', label: '셀', description: '선택한 그룹의 구성원 + 사역자' },
  { value: 'intercession', icon: '🙏', label: '중보기도팀', description: '중보기도팀 + 사역자' },
] as const;

export const prayerCreateSchema = z.object({
  title: z.string().max(40, '기도제목은 40자까지 입력해주세요.').refine(value => value.trim().length > 0, '기도제목을 입력해주세요.'),
  body: z.string().max(1000, '기도내용은 1,000자까지 입력해주세요.'),
  categories: z.array(z.string().refine(value => prayerCategories.some(category => category === value), '올바른 카테고리를 선택해주세요.')).min(1, '카테고리를 하나 이상 선택해주세요.'),
  otherCategory: z.string().max(40, '기타 카테고리는 40자까지 입력해주세요.'),
  term: z.enum(['short', 'medium', 'long']),
  visibility: z.enum(['private', 'leaders', 'cell', 'intercession']),
  group: z.string(),
}).superRefine((values, context) => {
  if (values.categories.includes('기타') && !values.otherCategory.trim()) {
    context.addIssue({ code: 'custom', path: ['otherCategory'], message: '기타 카테고리를 입력해주세요.' });
  }
  if (needsPrayerGroup(values.visibility) && !prayerGroups.some(group => group === values.group)) {
    context.addIssue({ code: 'custom', path: ['group'], message: '올릴 그룹을 선택해주세요.' });
  }
});

export const defaultPrayerValues: PrayerCreateValues = {
  title: '', body: '', categories: [], otherCategory: '', term: 'short', visibility: 'cell', group: prayerGroups[0],
};

export function needsPrayerGroup(visibility: PrayerVisibility) {
  return visibility === 'cell' || visibility === 'leaders';
}

export function getPrayerAudience(values: PrayerCreateValues) {
  switch (values.visibility) {
    case 'private': return '이 기도제목은 나만 볼 수 있어요.';
    case 'leaders': return `${values.group}의 리더·부리더와 사역자가 볼 수 있어요.`;
    case 'cell': return `${values.group}의 구성원과 사역자가 볼 수 있어요.`;
    case 'intercession': return '중보기도팀과 사역자가 볼 수 있어요.';
  }
}

export function getPrayerEndDate(term: PrayerCreateValues['term'], createdAt = new Date().toISOString()) {
  const date = new Date(createdAt);
  date.setUTCDate(date.getUTCDate() + prayerTerms.find(item => item.value === term)!.days);
  return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

// 그룹 변경이나 서로 다른 공개 대상 간 변경도 새 열람자가 생기므로 확인한다.
export function expandsPrayerAudience(previous: PrayerCreateValues, next: PrayerCreateValues) {
  if (next.visibility === 'private') return false;
  if (previous.visibility === 'private') return true;
  if (previous.visibility === next.visibility) return needsPrayerGroup(next.visibility) && previous.group !== next.group;
  return !(previous.visibility === 'cell' && next.visibility === 'leaders' && previous.group === next.group);
}

const storageKey = 'ubique-demo-created-prayers';
export function readSavedPrayers(): SavedPrayer[] {
  const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is SavedPrayer => item && typeof item.id === 'string'
    && typeof item.createdAt === 'string' && Number.isFinite(Date.parse(item.createdAt))
    && typeof item.updatedAt === 'string' && prayerCreateSchema.safeParse(item.values).success);
}

export function savePrayer(values: PrayerCreateValues, existing?: SavedPrayer): SavedPrayer {
  const now = new Date().toISOString();
  const saved = { id: existing?.id ?? crypto.randomUUID(), values: { ...values, otherCategory: values.categories.includes('기타') ? values.otherCategory : '' }, createdAt: existing?.createdAt ?? now, updatedAt: now };
  const prayers = readSavedPrayers();
  localStorage.setItem(storageKey, JSON.stringify([saved, ...prayers.filter(prayer => prayer.id !== saved.id)]));
  return saved;
}
