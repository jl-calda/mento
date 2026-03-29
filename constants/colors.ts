export const themes = {
  white: {
    background: '#FFFFFF',
    surface: '#F5F5F5',
    surfaceAlt: '#EEEEEE',
    border: '#E0E0E0',
    borderLight: '#F0F0F0',
    text: '#111111',
    textSecondary: '#999999',
    textMuted: '#CCCCCC',
  },
  cream: {
    background: '#FAF6EE',
    surface: '#F0EAE0',
    surfaceAlt: '#EDE6D8',
    border: '#D4C8B8',
    borderLight: '#E8DFD0',
    text: '#1C1208',
    textSecondary: '#8A7A6A',
    textMuted: '#C8B89A',
  },
  accent: {
    green: '#2A4A2E',
    greenLight: '#C5D4BB',
    burgundy: '#7A2D3A',
    burgundyLight: '#EEDADC',
    navy: '#1E3A5F',
    navyLight: '#D4DCE8',
    gold: '#C8A87A',
  },
} as const;

export type ThemeName = 'white' | 'cream';
export type ThemeColors = typeof themes.white;
export type AccentColors = typeof themes.accent;
