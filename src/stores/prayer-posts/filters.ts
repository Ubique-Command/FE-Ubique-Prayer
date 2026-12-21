import { create } from 'zustand';

interface PrayerFiltersState {
  group: string;
  feed: 'group' | 'intercession';
  myStatus: 'OPEN' | 'ANSWERED' | 'ALL';
  setFeed: (feed: 'group' | 'intercession') => void;
  setMyStatus: (status: 'OPEN' | 'ANSWERED' | 'ALL') => void;
  mine: boolean;
  setMine: (mine: boolean) => void;
  selectedCategories: string[];
  term: string | null;
  onlyPrayed: boolean;
  scrollY: number;
  setGroup: (group: string) => void;
  setSelectedCategories: (value: string[] | ((previous: string[]) => string[])) => void;
  setTerm: (value: string | null | ((previous: string | null) => string | null)) => void;
  setOnlyPrayed: (value: boolean | ((previous: boolean) => boolean)) => void;
  setScrollY: (scrollY: number) => void;
}

export const usePrayerFiltersStore = create<PrayerFiltersState>(set => ({
  group: '', feed: 'group', myStatus: 'OPEN', setFeed: feed => set({ feed }), setMyStatus: myStatus => set({ myStatus }), mine: false, setMine: mine => set({ mine, group: '', scrollY: 0 }), selectedCategories: [], term: null, onlyPrayed: false, scrollY: 0,
  setGroup: group => set({ group }),
  setSelectedCategories: value => set(state => ({ selectedCategories: typeof value === 'function' ? value(state.selectedCategories) : value })),
  setTerm: value => set(state => ({ term: typeof value === 'function' ? value(state.term) : value })),
  setOnlyPrayed: value => set(state => ({ onlyPrayed: typeof value === 'function' ? value(state.onlyPrayed) : value })),
  setScrollY: scrollY => set({ scrollY }),
}));
