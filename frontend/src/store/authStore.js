import { create } from 'zustand';
import { api } from '../services/api.js';

const storedToken = localStorage.getItem('accessToken');

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: storedToken,
  loading: true,
  error: '',
  setSession: ({ user, accessToken }) => {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    set({ user, accessToken, error: '' });
  },
  bootstrap: async () => {
    try {
      const data = await api.me();
      set({ user: data.user, loading: false });
    } catch {
      localStorage.removeItem('accessToken');
      set({ user: null, accessToken: null, loading: false });
    }
  },
  loginGoogle: async (credential) => {
    set({ loading: true, error: '' });
    try {
      const data = await api.loginWithGoogle(credential);
      get().setSession(data);
      set({ loading: false });
      return data;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },
  logout: async () => {
    await api.logout().catch(() => null);
    localStorage.removeItem('accessToken');
    set({ user: null, accessToken: null });
  }
}));
