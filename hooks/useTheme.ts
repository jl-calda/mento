import { useMemo } from 'react';
import { useThemeStore } from '../store/themeStore';
import { themes, ThemeColors, AccentColors } from '../constants/colors';

interface UseThemeReturn {
  theme: ThemeColors;
  accent: AccentColors;
  themeName: 'white' | 'cream';
  setTheme: (name: 'white' | 'cream') => void;
}

export function useTheme(): UseThemeReturn {
  const themeName = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  const theme = useMemo(() => themes[themeName], [themeName]);
  const accent = useMemo(() => themes.accent, []);

  return { theme, accent, themeName, setTheme };
}
