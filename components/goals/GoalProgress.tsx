import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { ThemedView } from '../shared/ThemedView';
import { Goal, Expense } from '../../types';

interface GoalProgressProps {
  goals: Goal[];
  expenses: Expense[];
  onAcceptSuggestion: () => void;
  onDeclineSuggestion: () => void;
}

const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

export function GoalProgress({
  goals,
  expenses,
  onAcceptSuggestion,
  onDeclineSuggestion,
}: GoalProgressProps) {
  const { theme, accent } = useTheme();
  const { format } = useCurrency();

  const hasEnoughData = useMemo(() => {
    if (expenses.length === 0) return false;
    const sorted = [...expenses].sort(
      (a, b) => new Date(a.expense_date).getTime() - new Date(b.expense_date).getTime()
    );
    const earliest = new Date(sorted[0].expense_date).getTime();
    const latest = new Date(sorted[sorted.length - 1].expense_date).getTime();
    return latest - earliest >= TWO_WEEKS_MS;
  }, [expenses]);

  const shoppingTotal = useMemo(() => {
    return expenses
      .filter((e) => e.category === 'shopping')
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const hasShoppingGoal = goals.some(
    (g) => g.category === 'shopping' && g.is_active
  );

  const suggestedLimit = useMemo(() => {
    if (!hasEnoughData || hasShoppingGoal || shoppingTotal === 0) return null;
    return Math.round(shoppingTotal * 1.1 / 50) * 50 || 350;
  }, [hasEnoughData, hasShoppingGoal, shoppingTotal]);

  if (!suggestedLimit) return null;

  return (
    <ThemedView
      variant="surface"
      style={[styles.container, { borderColor: theme.border }]}
    >
      <View style={[styles.accentBar, { backgroundColor: accent.burgundy }]} />

      <ThemedText variant="bodySmall" color="textSecondary" style={styles.prompt}>
        Based on your spending, you might want to set a shopping limit. Try{' '}
        {format(suggestedLimit)}/month?
      </ThemedText>

      <View style={styles.buttonRow}>
        <Pressable
          onPress={onAcceptSuggestion}
          style={[styles.button, { backgroundColor: accent.green }]}
        >
          <ThemedText variant="body" style={styles.buttonTextLight}>
            Yes
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={onDeclineSuggestion}
          style={[styles.button, { borderColor: theme.border, borderWidth: 1 }]}
        >
          <ThemedText variant="body">No</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginVertical: 12,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  prompt: {
    fontStyle: 'italic',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonTextLight: {
    color: '#FFFFFF',
  },
});
