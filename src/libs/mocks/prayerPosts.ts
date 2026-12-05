import type { PrayerPost } from '@/types/prayerPost';

export const categories = ['건강', '가족', '재정', '진로·직장', '관계', '신앙', '기타'] as const;
export const terms = ['단기', '중기', '장기'] as const;
export const groups = ['유비크 3셀', 'IT사역팀'] as const;
// API 연동 시 서버가 열람 권한을 검증한 목록으로 교체한다.
export const demoPrayerPosts: PrayerPost[] = [
  { id: '1', group: groups[0], title: '아버지 건강검진 결과가 좋도록', body: '다음 주 정밀검사 결과가 나와요. 마음이 많이 쓰이네요.', categories: ['건강', '가족'], term: '단기', author: '서지민', color: '#2c9092', createdAt: '2026-11-03', prayerCount: 7 },
  { id: '2', group: groups[0], title: '다시 말씀 읽는 습관을 회복하도록', body: '요즘 마음이 많이 지쳐 있어요.', categories: ['신앙'], term: '중기', author: '조윤구', color: '#a37112', createdAt: '2026-11-01', prayerCount: 4 },
  { id: '3', group: groups[0], title: 'IT사역팀이 한마음으로 섬기도록', body: '1차 개발 일정이 촉박해서 팀원들이 지치지 않기를 바랍니다.', categories: ['신앙'], term: '중기', author: '고정훈', color: '#805abb', createdAt: '2026-10-30', prayerCount: 11, isMine: true, heartCount: 2 },
  { id: '4', group: groups[0], title: '이직 면접이 잘 되도록', body: '새로운 시작을 위해 함께 기도해주세요.', categories: ['진로·직장'], term: '단기', author: '김진현', color: '#6082a8', createdAt: '2026-10-28', prayerCount: 9, hasPrayed: true, answer: '합격했어요! 기도해주셔서 감사합니다 🙏' },
  { id: '5', group: groups[1], title: '함께 섬기는 기쁨을 누리도록', body: '서로를 격려하며 맡겨진 사역을 잘 감당하기를 기도해요.', categories: ['신앙', '관계'], term: '장기', author: '서지민', color: '#2c9092', createdAt: '2026-11-04', prayerCount: 3, updates: [{ type: 'note', text: '첫 모임을 잘 마쳤어요. 계속 함께 기도해주세요.', date: '2026-11-06' }] },
];
