import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { fonts } from '../../constants/fonts';

interface ThemedTextProps extends TextProps {
  variant?: keyof typeof fonts;
  color?: 'text' | 'textSecondary' | 'textMuted';
}

export function ThemedText({
  variant = 'body',
  color = 'text',
  style,
  ...props
}: ThemedTextProps) {
  const { theme } = useTheme();

  return (
    <Text
      style={[fonts[variant], { color: theme[color] }, style]}
      {...props}
    />
  );
}
