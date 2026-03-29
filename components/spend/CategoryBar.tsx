import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { ExpenseCategory } from '../../types';

interface CategoryBarProps {
  category: string;
  amount: number;
  maxAmount: number;
  color: string;
}

function getCategoryColor(
  category: string,
  accent: { green: string; burgundy: string; navy: string; gold: string }
): string {
  switch (category as ExpenseCategory) {
    case 'food':
      return accent.green;
    case 'shopping':
      return accent.burgundy;
    case 'transport':
      return accent.navy;
    case 'health':
      return accent.gold;
    case 'entertainment':
    case 'other':
    default:
      return '#999999';
  }
}

export function CategoryBar({ category, amount, maxAmount, color }: CategoryBarProps) {
  const { theme, accent } = useTheme();
  const { format } = useCurrency();

  const fillRatio = maxAmount > 0 ? amount / maxAmount : 0;
  const barColor = color || getCategoryColor(category, accent);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <ThemedText variant="bodySmall" color="text">
          {category}
        </ThemedText>
        <ThemedText variant="amountSm" color="text">
          {format(amount)}
        </ThemedText>
      </View>
      <View style={[styles.barTrack, { backgroundColor: theme.surfaceAlt }]}>
        <View
          style={[
            styles.barFill,
            {
              backgroundColor: barColor,
              width: `${Math.min(fillRatio * 100, 100)}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  barTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    borderRadius: 2,
  },
});
