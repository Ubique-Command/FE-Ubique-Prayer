import { z } from 'zod';
export const receivedHeartSchema = z.object({ message: z.string().max(300, '받은 마음은 300자까지 입력해주세요.').refine(value => value.trim().length > 0, '받은 마음을 적어주세요.') });
export function formatPrayerDate(value: string) {
  return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit' }).format(new Date(value));
}
