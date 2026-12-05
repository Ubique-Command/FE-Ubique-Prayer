import { create } from 'zustand';
import { getKstDate, readPrayerRecords, writePrayerRecords, type PrayerRecords } from '@/libs/utils/prayer-posts';

interface PrayerRecordsState {
  records: PrayerRecords;
  ready: boolean;
  hydrate: () => void;
  pray: (id: string) => boolean;
}

export const usePrayerRecordsStore = create<PrayerRecordsState>((set, get) => ({
  records: {},
  ready: false,
  hydrate: () => set({ records: readPrayerRecords(), ready: true }),
  pray: id => {
    const date = getKstDate();
    const current = get().records;
    const dates = [...new Set([...(current[id] ?? []), ...(readPrayerRecords()[id] ?? [])])];
    // 같은 게시물에는 KST 날짜당 한 번만 추가하고, 과거 날짜는 누적 횟수로 유지한다.
    if (dates.includes(date)) { set({ records: { ...current, [id]: dates } }); return false; }
    const records = { ...readPrayerRecords(), ...current, [id]: [...dates, date] };
    try { writePrayerRecords(records); } catch { /* 저장소 제한 시 현재 세션에서 유지한다. */ }
    set({ records });
    return true;
  },
}));
