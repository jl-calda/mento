import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface ThemedViewProps extends ViewProps {
  variant?: 'background' | 'surface' | 'surfaceAlt';
}

export function ThemedView({ variant = 'background', style, ...props }: ThemedViewProps) {
  const { theme } = useTheme();

  const backgroundMap = {
    background: theme.background,
    surface: theme.surface,
    surfaceAlt: theme.surfaceAlt,
  };

  return (
    <View style={[{ backgroundColor: backgroundMap[variant] }, style]} {...props} />
  );
}
