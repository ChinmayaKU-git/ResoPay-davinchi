import { create } from 'zustand';
import { api } from '../utils/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('resopay_token'),
  isAuthenticated: !!localStorage.getItem('resopay_token'),
  loading: true,

  initialize: async () => {
    const token = localStorage.getItem('resopay_token');
    if (!token) {
      set({ loading: false, isAuthenticated: false });
      return;
    }
    try {
      const data = await api.getMe();
      set({ user: data.user, isAuthenticated: true, loading: false });
    } catch {
      localStorage.removeItem('resopay_token');
      set({ user: null, token: null, isAuthenticated: false, loading: false });
    }
  },

  login: async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('resopay_token', data.token);
    set({ user: data.user, token: data.token, isAuthenticated: true });
    return data;
  },

  register: async (name, email, password) => {
    await api.register({ name, email, password });
  },

  logout: () => {
    localStorage.removeItem('resopay_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
