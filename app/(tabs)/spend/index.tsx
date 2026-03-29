import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';
import { useCurrency } from '../../../hooks/useCurrency';
import { MonthSummary } from '../../../components/spend/MonthSummary';
import { CategoryBar } from '../../../components/spend/CategoryBar';
import { ExpenseList } from '../../../components/spend/ExpenseList';
import { ThemedText } from '../../../components/shared/ThemedText';
import { ThemedView } from '../../../components/shared/ThemedView';
import { supabase } from '../../../lib/supabase';
import { useUserStore } from '../../../store/userStore';
import { Expense, ExpenseCategory } from '../../../types';

const MONTH_NAMES: string[] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface CategoryTotal {
  category: string;
  amount: number;
}

function getMonthBounds(year: number, month: number): { start: string; end: string } {
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const nextMonth = new Date(year, month + 1, 1);
  const end = nextMonth.toISOString().split('T')[0];
  return { start, end };
}

export default function SpendScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const { format } = useCurrency();
  const profile = useUserStore((s) => s.profile);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const monthLabel = MONTH_NAMES[selectedMonth];

  const fetchExpenses = useCallback(async () => {
    if (!profile) return;

    const { start, end } = getMonthBounds(selectedYear, selectedMonth);

    const { data } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', profile.id)
      .gte('expense_date', start)
      .lt('expense_date', end)
      .order('expense_date', { ascending: false });

    setExpenses((data ?? []) as Expense[]);
  }, [profile, selectedYear, selectedMonth]);

  const loadData = useCallback(async () => {
    setLoading(true);
    await fetchExpenses();
    setLoading(false);
  }, [fetchExpenses]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchExpenses();
    setRefreshing(false);
  }, [fetchExpenses]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const categoryTotals: CategoryTotal[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const expense of expenses) {
      const cat = expense.category ?? 'other';
      map.set(cat, (map.get(cat) ?? 0) + expense.amount);
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const maxCategoryAmount = useMemo(
    () => (categoryTotals.length > 0 ? categoryTotals[0].amount : 0),
    [categoryTotals]
  );

  const recentExpenses = useMemo(
    () => expenses.slice(0, 10),
    [expenses]
  );

  const goToPreviousMonth = useCallback(() => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  }, [selectedMonth]);

  const goToNextMonth = useCallback(() => {
    const isCurrentMonth =
      selectedYear === now.getFullYear() && selectedMonth === now.getMonth();
    if (isCurrentMonth) return;

    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  }, [selectedMonth, selectedYear, now]);

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth();

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator color={accent.green} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <FlatList
        data={[{ key: 'content' }]}
        keyExtractor={(item) => item.key}
        renderItem={() => (
          <View style={styles.content}>
            {/* Month navigation */}
            <View style={styles.monthNav}>
              <Pressable onPress={goToPreviousMonth} style={styles.arrowButton}>
                <ThemedText variant="body" color="text">
                  {'\u2039'}
                </ThemedText>
              </Pressable>

              <MonthSummary
                totalSpent={totalSpent}
                month={monthLabel}
                year={selectedYear}
              />

              <Pressable
                onPress={goToNextMonth}
                style={[styles.arrowButton, isCurrentMonth && styles.arrowDisabled]}
                disabled={isCurrentMonth}
              >
                <ThemedText
                  variant="body"
                  color={isCurrentMonth ? 'textMuted' : 'text'}
                >
                  {'\u203A'}
                </ThemedText>
              </Pressable>
            </View>

            {/* Category breakdown */}
            {categoryTotals.length > 0 && (
              <View style={styles.section}>
                <ThemedText
                  variant="sectionHead"
                  color="textSecondary"
                  style={styles.sectionLabel}
                >
                  BY CATEGORY
                </ThemedText>
                {categoryTotals.map((cat) => (
                  <CategoryBar
                    key={cat.category}
                    category={cat.category}
                    amount={cat.amount}
                    maxAmount={maxCategoryAmount}
                    color=""
                  />
                ))}
              </View>
            )}

            {/* Recent expenses */}
            {recentExpenses.length > 0 && (
              <View style={styles.section}>
                <ThemedText
                  variant="sectionHead"
                  color="textSecondary"
                  style={styles.sectionLabel}
                >
                  RECENT
                </ThemedText>
                <ExpenseList expenses={recentExpenses} />
              </View>
            )}

            {/* Empty state */}
            {expenses.length === 0 && (
              <View style={styles.emptyState}>
                <ThemedText variant="body" color="textMuted">
                  No expenses recorded for {monthLabel}.
                </ThemedText>
              </View>
            )}
          </View>
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={accent.green}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 60,
  },
  content: {
    paddingHorizontal: 16,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
  },
  arrowButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  section: {
    marginTop: 24,
  },
  sectionLabel: {
    marginBottom: 12,
  },
  emptyState: {
    paddingVertical: 48,
    alignItems: 'center',
  },
});
