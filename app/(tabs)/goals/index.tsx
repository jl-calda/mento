import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';
import { useCurrency } from '../../../hooks/useCurrency';
import { useSubscription } from '../../../hooks/useSubscription';
import { GoalCard } from '../../../components/goals/GoalCard';
import { GoalProgress } from '../../../components/goals/GoalProgress';
import { ThemedText } from '../../../components/shared/ThemedText';
import { ThemedView } from '../../../components/shared/ThemedView';
import { supabase } from '../../../lib/supabase';
import { useUserStore } from '../../../store/userStore';
import { Goal, Expense } from '../../../types';

const FREE_GOAL_LIMIT = 3;

const MONTH_NAMES: string[] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface GoalWithAmount {
  goal: Goal;
  currentAmount: number;
}

function getMonthBounds(): { start: string; end: string; label: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const nextMonth = new Date(year, month + 1, 1);
  const end = nextMonth.toISOString().split('T')[0];
  const label = `${MONTH_NAMES[month]} ${year}`;
  return { start, end, label };
}

export default function GoalsScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const { format } = useCurrency();
  const { isPro } = useSubscription();
  const profile = useUserStore((s) => s.profile);

  const [goals, setGoals] = useState<Goal[]>([]);
  const [monthExpenses, setMonthExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const { start, end, label: monthLabel } = useMemo(() => getMonthBounds(), []);

  const fetchData = useCallback(async () => {
    if (!profile) return;

    const [goalsResult, expensesResult] = await Promise.all([
      supabase
        .from('goals')
        .select('*')
        .eq('user_id', profile.id)
        .eq('is_active', true)
        .order('created_at', { ascending: true }),
      supabase
        .from('expenses')
        .select('*')
        .eq('user_id', profile.id)
        .gte('expense_date', start)
        .lt('expense_date', end),
    ]);

    setGoals((goalsResult.data ?? []) as Goal[]);
    setMonthExpenses((expensesResult.data ?? []) as Expense[]);
  }, [profile, start, end]);

  const loadData = useCallback(async () => {
    setLoading(true);
    await fetchData();
    setLoading(false);
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const goalsWithAmounts: GoalWithAmount[] = useMemo(() => {
    return goals.map((goal) => {
      const relevant = goal.category
        ? monthExpenses.filter((e) => e.category === goal.category)
        : monthExpenses;
      const currentAmount = relevant.reduce((sum, e) => sum + e.amount, 0);
      return { goal, currentAmount };
    });
  }, [goals, monthExpenses]);

  const displayedGoals = useMemo(() => {
    if (isPro) return goalsWithAmounts;
    return goalsWithAmounts.slice(0, FREE_GOAL_LIMIT);
  }, [goalsWithAmounts, isPro]);

  const handleAcceptSuggestion = useCallback(async () => {
    if (!profile) return;

    const shoppingTotal = monthExpenses
      .filter((e) => e.category === 'shopping')
      .reduce((sum, e) => sum + e.amount, 0);

    const suggestedAmount = Math.round((shoppingTotal * 1.1) / 50) * 50 || 350;

    const { data } = await supabase
      .from('goals')
      .insert({
        user_id: profile.id,
        type: 'spend_limit',
        category: 'shopping',
        amount: suggestedAmount,
        period: 'monthly',
        is_active: true,
        ai_suggested: true,
      })
      .select()
      .single();

    if (data) {
      setGoals((prev) => [...prev, data as Goal]);
    }
  }, [profile, monthExpenses]);

  const handleDeclineSuggestion = useCallback(() => {
    // No-op: the GoalProgress component handles its own visibility
  }, []);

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
        data={displayedGoals}
        keyExtractor={(item) => item.goal.id}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <ThemedText variant="sectionHead" color="textSecondary">
                GOALS
              </ThemedText>
              <ThemedText variant="caption" color="textMuted" style={styles.monthLabel}>
                {monthLabel}
              </ThemedText>
            </View>

            {/* AI suggestion */}
            <GoalProgress
              goals={goals}
              expenses={monthExpenses}
              onAcceptSuggestion={handleAcceptSuggestion}
              onDeclineSuggestion={handleDeclineSuggestion}
            />

            {/* Free tier notice */}
            {!isPro && goalsWithAmounts.length > FREE_GOAL_LIMIT && (
              <View style={styles.proNotice}>
                <ThemedText variant="bodySmall" color="textSecondary">
                  Free plan: {FREE_GOAL_LIMIT} goals. Upgrade to Pro for unlimited.
                </ThemedText>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <GoalCard goal={item.goal} currentAmount={item.currentAmount} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <ThemedText variant="body" color="textMuted">
              No active goals yet. Set a spending limit to get started.
            </ThemedText>
          </View>
        }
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  monthLabel: {
    marginTop: 4,
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  proNotice: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyState: {
    paddingHorizontal: 16,
    paddingVertical: 48,
    alignItems: 'center',
  },
});
