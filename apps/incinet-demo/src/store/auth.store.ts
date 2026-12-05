import { create } from 'zustand';
import { resetDemo } from '../api/client';
import type { User } from '../types';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  legalAccepted: boolean;
  setAuth: (token: string, user: User) => void;
  acceptLegalTerms: () => void;
  logout: () => void;
}

const signedOut = { token: null, user: null, isAuthenticated: false, legalAccepted: false };

export const useAuthStore = create<AuthState>((set) => ({
  ...signedOut,
  setAuth: (token, user) => set({ token, user, isAuthenticated: true, legalAccepted: false }),
  acceptLegalTerms: () => set({ legalAccepted: true }),
  logout: () => {
    resetDemo();
    set(signedOut);
  },
}));
