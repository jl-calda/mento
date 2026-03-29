import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { ThemedView } from '../shared/ThemedView';

interface MonthSummaryProps {
  totalSpent: number;
  month: string;
  year: number;
}

export function MonthSummary({ totalSpent, month, year }: MonthSummaryProps) {
  const { accent } = useTheme();
  const { format } = useCurrency();

  return (
    <ThemedView style={styles.container}>
      <ThemedText variant="sectionHead" color="textSecondary">
        {month} {year}
      </ThemedText>
      <ThemedText variant="amount" style={[styles.total, { color: accent.green }]}>
        {format(totalSpent)}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  total: {
    marginTop: 4,
  },
});
