import { create } from 'zustand';

interface AuthState {
  user: any | null;
  token: string | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  checkAuth: () => void;
  setUser: (user: any) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  login: (token, user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
    set({ token, user });
  },
  setUser: (user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
    }
    set({ user });
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    set({ token: null, user: null });
  },
  checkAuth: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        try {
          set({ token, user: JSON.parse(userStr) });
        } catch (e) {
          console.error('Invalid user data in storage');
          set({ token: null, user: null });
        }
      } else {
        set({ token: null, user: null });
      }
    }
  }
}));
