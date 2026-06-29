import { create } from 'zustand';

export const useTemporalStore = create((set) => ({
  currentMode: 'business',
  nextBusinessDay: null,
  override: null,
  holidays: [],

  setMode: (currentMode, nextBusinessDay) => set({ currentMode, nextBusinessDay }),
  setOverride: (override) => set({ override }),
  setHolidays: (holidays) => set({ holidays }),
}));
