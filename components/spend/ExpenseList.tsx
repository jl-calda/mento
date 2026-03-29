import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { ThemedView } from '../shared/ThemedView';
import { Expense, ExpenseCategory } from '../../types';

interface ExpenseListProps {
  expenses: Expense[];
}

function getCategoryDotColor(
  category: ExpenseCategory | null,
  accent: { green: string; burgundy: string; navy: string; gold: string }
): string {
  switch (category) {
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

function groupByDay(expenses: Expense[]): Record<string, Expense[]> {
  const groups: Record<string, Expense[]> = {};
  for (const expense of expenses) {
    const day = expense.expense_date;
    if (!groups[day]) {
      groups[day] = [];
    }
    groups[day].push(expense);
  }
  return groups;
}

function formatDayLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  const { theme, accent } = useTheme();
  const { format } = useCurrency();

  const grouped = groupByDay(expenses);
  const sortedDays = Object.keys(grouped).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <ThemedView style={styles.container}>
      {sortedDays.map((day) => (
        <View key={day} style={styles.dayGroup}>
          <ThemedText variant="sectionHead" color="textSecondary" style={styles.dayLabel}>
            {formatDayLabel(day)}
          </ThemedText>
          {grouped[day].map((expense) => {
            const dotColor = getCategoryDotColor(expense.category, accent);
            return (
              <View key={expense.id} style={styles.row}>
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
                <ThemedText variant="body" color="text" style={styles.merchant} numberOfLines={1}>
                  {expense.merchant ?? 'Unknown'}
                </ThemedText>
                {expense.category != null && (
                  <View style={[styles.pill, { borderColor: theme.border }]}>
                    <ThemedText variant="caption" color="textSecondary">
                      {expense.category}
                    </ThemedText>
                  </View>
                )}
                <ThemedText variant="amountSm" color="text">
                  {format(expense.amount)}
                </ThemedText>
              </View>
            );
          })}
        </View>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  dayGroup: {
    marginBottom: 20,
  },
  dayLabel: {
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  merchant: {
    flex: 1,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginRight: 12,
  },
});
