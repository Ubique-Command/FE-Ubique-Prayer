import { z } from 'zod';
import type { PrayerCreateValues, PrayerVisibility } from '@/types/prayerCreate';

export const prayerCategories = ['건강', '가족', '재정', '진로·직장', '관계', '신앙', '기타'] as const;
export const prayerTerms = [
  { value: 'short', label: '단기', description: '1~2개월', days: 60 },
  { value: 'medium', label: '중기', description: '6개월', days: 182 },
  { value: 'long', label: '장기', description: '1년 이상', days: 365 },
] as const;
export const prayerVisibilities = [
  { value: 'private', icon: 'lock', label: '나만 보기', description: '나만 볼 수 있어요' },
  { value: 'leaders', icon: 'user', label: '셀리더, 팀리더만', description: '선택한 그룹의 리더·부리더 + 사역자' },
  { value: 'cell', icon: 'users', label: '셀', description: '선택한 그룹의 구성원 + 사역자' },
  { value: 'intercession', icon: 'pray', label: '중보기도팀', description: '중보기도팀 + 사역자' },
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
  if (needsPrayerGroup(values.visibility) && !/^[1-9]\d*$/.test(values.group)) {
    context.addIssue({ code: 'custom', path: ['group'], message: '올릴 그룹을 선택해주세요.' });
  }
});

export const defaultPrayerValues: PrayerCreateValues = {
  title: '', body: '', categories: [], otherCategory: '', term: 'short', visibility: 'cell', group: '',
};

export function needsPrayerGroup(visibility: PrayerVisibility) {
  return visibility === 'cell' || visibility === 'leaders';
}

export function getPrayerAudience(values: PrayerCreateValues, groupName = values.group) {
  switch (values.visibility) {
    case 'private': return '이 기도제목은 나만 볼 수 있어요.';
    case 'leaders': return `${groupName}의 리더·부리더와 사역자가 볼 수 있어요.`;
    case 'cell': return `${groupName}의 구성원과 사역자가 볼 수 있어요.`;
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
