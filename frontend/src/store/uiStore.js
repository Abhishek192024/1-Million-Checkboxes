import { create } from 'zustand';

const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;

export const useUiStore = create((set) => ({
  dark: localStorage.getItem('theme') ? localStorage.getItem('theme') === 'dark' : prefersDark,
  connection: 'connecting',
  rateLimit: null,
  setConnection: (connection) => set({ connection }),
  setRateLimit: (rateLimit) => set({ rateLimit }),
  toggleDark: () =>
    set((state) => {
      const dark = !state.dark;
      localStorage.setItem('theme', dark ? 'dark' : 'light');
      return { dark };
    })
}));
