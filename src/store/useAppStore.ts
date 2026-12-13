import { create } from 'zustand';

import { MealType } from '@/types/nutrition';
import { shiftDateKey, toDateKey } from '@/utils/date';

interface AppState {
  selectedDate: string;
  activeMealType: MealType;
  analyticsRangeDays: 7 | 14;
  setSelectedDate: (date: string) => void;
  shiftSelectedDate: (deltaDays: number) => void;
  resetToToday: () => void;
  setActiveMealType: (mealType: MealType) => void;
  setAnalyticsRangeDays: (days: 7 | 14) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedDate: toDateKey(),
  activeMealType: 'breakfast',
  analyticsRangeDays: 7,
  setSelectedDate: (date) => set({ selectedDate: date }),
  shiftSelectedDate: (deltaDays) =>
    set((state) => ({ selectedDate: shiftDateKey(state.selectedDate, deltaDays) })),
  resetToToday: () => set({ selectedDate: toDateKey() }),
  setActiveMealType: (activeMealType) => set({ activeMealType }),
  setAnalyticsRangeDays: (analyticsRangeDays) => set({ analyticsRangeDays }),
}));
