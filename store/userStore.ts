import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Profile, JournalStyle } from '../types';

interface UserState {
  profile: Profile | null;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  setProfile: (profile: Profile | null) => void;
  setIsAuthenticated: (auth: boolean) => void;
  setHasOnboarded: (onboarded: boolean) => void;
  updateProfile: (updates: Partial<Profile>) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      profile: null,
      isAuthenticated: false,
      hasOnboarded: false,
      setProfile: (profile) => set({ profile }),
      setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setHasOnboarded: (hasOnboarded) => set({ hasOnboarded }),
      updateProfile: (updates) =>
        set((state) => ({
          profile: state.profile ? { ...state.profile, ...updates } : null,
        })),
    }),
    {
      name: 'mento-user',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
