import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeName } from '../types';

interface ThemeState {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'white',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'mento-theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
