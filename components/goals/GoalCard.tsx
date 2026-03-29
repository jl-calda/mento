import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { ThemedView } from '../shared/ThemedView';
import { Goal } from '../../types';

interface GoalCardProps {
  goal: Goal;
  currentAmount: number;
}

export function GoalCard({ goal, currentAmount }: GoalCardProps) {
  const { theme, accent } = useTheme();
  const { format } = useCurrency();

  const percentage = goal.amount > 0 ? (currentAmount / goal.amount) * 100 : 0;
  const clampedWidth = Math.min(percentage, 100);
  const isOver = currentAmount > goal.amount;
  const barColor = isOver ? accent.burgundy : accent.green;

  const label = goal.category
    ? `${goal.category.charAt(0).toUpperCase()}${goal.category.slice(1)} budget`
    : 'Budget';

  return (
    <ThemedView variant="surface" style={[styles.container, { borderColor: theme.border }]}>
      <ThemedText variant="body" style={styles.name}>
        {label}
      </ThemedText>

      <View style={styles.amountRow}>
        <ThemedText variant="body">
          {format(currentAmount)}
        </ThemedText>
        <ThemedText variant="body" color="textSecondary">
          {' / '}
          {format(goal.amount)}
        </ThemedText>
      </View>

      <View style={[styles.barTrack, { backgroundColor: theme.surfaceAlt }]}>
        <View
          style={[
            styles.barFill,
            { width: `${clampedWidth}%`, backgroundColor: barColor },
          ]}
        />
      </View>

      <ThemedText
        variant="bodySmall"
        color="textSecondary"
        style={styles.percentage}
      >
        {Math.round(percentage)}%
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginVertical: 6,
  },
  name: {
    marginBottom: 4,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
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
  percentage: {
    marginTop: 4,
    textAlign: 'right',
  },
});
