import { z } from 'zod';
import type { PrayerPost } from '@/types/prayerPost';

export const receivedHeartSchema = z.object({ message: z.string().max(300, '받은 마음은 300자까지 입력해주세요.').refine(value => value.trim().length > 0, '받은 마음을 적어주세요.') });

export function getPrayerDaysRemaining(post: PrayerPost, now = new Date()) {
  const days = post.term === '단기' ? 60 : post.term === '중기' ? 182 : 365;
  const createdDay = post.createdAt.slice(0, 10);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  return Math.ceil((Date.parse(`${createdDay}T00:00:00+09:00`) + days * 86400000 - Date.parse(`${today}T00:00:00+09:00`)) / 86400000);
}

export function formatPrayerDate(value: string) {
  return value.slice(5, 10).replace('-', '.');
}

export function getSenderGroup(post: PrayerPost, senderGroups: readonly string[]) {
  return senderGroups.find(group => group === post.group) ?? '소속 그룹 없음';
}

// API 연동 전 예시 저장. 다른 기도자에게 받은 마음 내용은 노출하지 않는다.
export function saveReceivedHeart(postId: string, message: string, group: string) {
  receivedHeartSchema.parse({ message });
  const key = 'ubique-demo-received-hearts';
  const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (!Array.isArray(stored)) throw new Error('저장 데이터를 확인해주세요.');
  const entry = { id: crypto.randomUUID(), postId, message, sender: '고정훈', group, createdAt: new Date().toISOString() };
  localStorage.setItem(key, JSON.stringify([...stored, entry]));
}
