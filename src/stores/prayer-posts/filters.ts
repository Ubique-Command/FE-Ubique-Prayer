import { create } from 'zustand';

interface PrayerFiltersState {
  group: string;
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
  group: '유비크 3셀', mine: false, setMine: mine => set({ mine, group: '', scrollY: 0 }), selectedCategories: [], term: null, onlyPrayed: false, scrollY: 0,
  setGroup: group => set({ group }),
  setSelectedCategories: value => set(state => ({ selectedCategories: typeof value === 'function' ? value(state.selectedCategories) : value })),
  setTerm: value => set(state => ({ term: typeof value === 'function' ? value(state.term) : value })),
  setOnlyPrayed: value => set(state => ({ onlyPrayed: typeof value === 'function' ? value(state.onlyPrayed) : value })),
  setScrollY: scrollY => set({ scrollY }),
}));
