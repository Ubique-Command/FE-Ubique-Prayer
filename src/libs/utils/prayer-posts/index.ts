export function getKstDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

// 현재 예시 사용자의 게시물별 기도 날짜 이력. 자정에도 이전 날짜를 지우지 않는다.
export type PrayerRecords = Record<string, string[]>;
const prayerStorageKey = 'ubique-prayer-demo-prayers';

export function readPrayerRecords(): PrayerRecords {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(prayerStorageKey) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((date: unknown) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))));
  } catch { return {}; }
}

export function writePrayerRecords(records: PrayerRecords) {
  localStorage.setItem(prayerStorageKey, JSON.stringify(records));
}
