import { create } from 'zustand';
import { api } from '../services/api.js';

export const useCheckboxStore = create((set, get) => ({
  states: new Map(),
  stats: null,
  lastSeq: 0,
  loadingRanges: new Set(),
  error: '',
  applyUpdate: (update) => {
    if (!update || !Number.isInteger(Number(update.index))) return;
    set((state) => {
      const states = new Map(state.states);
      const previous = states.get(Number(update.index));
      states.set(Number(update.index), Boolean(update.checked));
      const nextChecked = Boolean(update.checked);
      const delta = previous === undefined || previous === nextChecked ? 0 : nextChecked ? 1 : -1;
      return {
        states,
        lastSeq: Math.max(state.lastSeq, Number(update.seq || 0)),
        stats: state.stats
          ? {
              ...state.stats,
              checked: state.stats.checked + delta,
              unchecked: state.stats.unchecked - delta,
              sequence: Math.max(state.stats.sequence || 0, Number(update.seq || 0))
            }
          : state.stats
      };
    });
  },
  applyUpdates: (updates) => updates.forEach((update) => get().applyUpdate(update)),
  loadRange: async (start, count) => {
    const key = `${start}:${count}`;
    if (get().loadingRanges.has(key)) return;
    set((state) => ({ loadingRanges: new Set(state.loadingRanges).add(key) }));
    try {
      const data = await api.getCheckboxes(start, count);
      set((state) => {
        const states = new Map(state.states);
        data.items.forEach((item) => states.set(item.index, item.checked));
        const loadingRanges = new Set(state.loadingRanges);
        loadingRanges.delete(key);
        return { states, stats: data.stats, loadingRanges, lastSeq: Math.max(state.lastSeq, data.stats.sequence || 0) };
      });
    } catch (error) {
      set((state) => {
        const loadingRanges = new Set(state.loadingRanges);
        loadingRanges.delete(key);
        return { loadingRanges, error: error.message };
      });
    }
  },
  optimisticToggle: (index, checked) => {
    set((state) => {
      const states = new Map(state.states);
      states.set(index, checked);
      return { states };
    });
  }
}));
