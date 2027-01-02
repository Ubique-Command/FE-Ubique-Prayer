import { create } from 'zustand';
import type { Selection, Tab, Box } from '@/libs/utils/prayer-posts';
type State = Selection & {
  scrollY: number;
  toast: string;
  member?: { key: string; top: number };
  selectMember: (key?: string, top?: number) => void;
  update: (value: Partial<Selection>) => void;
  navigate: (tab: Tab, shortcut?: Box) => void;
  remember: (scrollY: number) => void;
  notify: (toast: string) => void;
  reset: () => void;
};
const defaults: Selection = {
  tab: 'home',
  group: 'all',
  box: 'mine',
  hide: { mine: true, prayed: true },
  byMember: false,
  filters: { categories: [] },
};
export const useBoard = create<State>((set) => ({
  ...defaults,
  toast: '',
  scrollY: 0,
  selectMember: (key, top = 0) => set({ member: key ? { key, top } : undefined }),
  update: (value) => set({ ...value, scrollY: 0, member: undefined }),
  navigate: (tab, shortcut) =>
    set((state) => ({
      tab,
      box: shortcut ?? 'mine',
      hide: shortcut ? { ...state.hide, [shortcut]: false } : state.hide,
      group: 'all',
      member: undefined,
      selectedUnit: undefined,
      byMember: false,
      scrollY: 0,
    })),
  remember: (scrollY) => set({ scrollY }),
  notify: (toast) => set({ toast }),
  reset: () => set({ ...defaults, member: undefined, selectedUnit: undefined, scrollY: 0, toast: '' }),
}));
