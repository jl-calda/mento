import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { ThemedText } from './ThemedText';

interface AINudgeProps {
  text: string;
}

export function AINudge({ text }: AINudgeProps) {
  const { accent } = useTheme();

  return (
    <View style={[styles.container, { borderLeftColor: accent.burgundy }]}>
      <ThemedText
        variant="bodySmall"
        color="textSecondary"
        style={styles.text}
      >
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderLeftWidth: 2,
    paddingLeft: 12,
    paddingVertical: 8,
    marginVertical: 12,
  },
  text: {
    fontStyle: 'italic',
  },
});
