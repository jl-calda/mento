import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Share,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../../hooks/useTheme';
import { useCurrency } from '../../../hooks/useCurrency';
import { useJournal } from '../../../hooks/useJournal';
import { CollageView } from '../../../components/journal/CollageView';
import { CaptureTimeline } from '../../../components/journal/CaptureTimeline';
import { AINudge } from '../../../components/shared/AINudge';
import { ThemedText } from '../../../components/shared/ThemedText';
import { ThemedView } from '../../../components/shared/ThemedView';
import { fonts } from '../../../constants/fonts';
import { supabase } from '../../../lib/supabase';
import { DayEntry, Capture, Expense, Goal } from '../../../types';

interface GoalWithProgress {
  goal: Goal;
  current: number;
}

export default function JournalEntryScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme, accent } = useTheme();
  const { format } = useCurrency();
  const { wrapUpDay, todayEntry } = useJournal();

  const [entry, setEntry] = useState<DayEntry | null>(null);
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [goals, setGoals] = useState<GoalWithProgress[]>([]);
  const [aiReflection, setAiReflection] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const isToday = todayEntry?.id === id;

  const fetchEntry = useCallback(async () => {
    if (!id) return;

    setLoading(true);

    const { data: entryData } = await supabase
      .from('day_entries')
      .select('*')
      .eq('id', id)
      .single();

    if (!entryData) {
      setLoading(false);
      return;
    }

    const typedEntry = entryData as DayEntry;
    setEntry(typedEntry);

    const [capturesResult, expensesResult] = await Promise.all([
      supabase
        .from('captures')
        .select('*')
        .eq('day_entry_id', id)
        .order('captured_at', { ascending: true }),
      supabase
        .from('expenses')
        .select('*')
        .eq('day_entry_id', id)
        .order('created_at', { ascending: true }),
    ]);

    setCaptures((capturesResult.data ?? []) as Capture[]);
    setExpenses((expensesResult.data ?? []) as Expense[]);

    // Fetch goals and compute progress from month expenses
    const entryMonth = typedEntry.entry_date.substring(0, 7);
    const monthStart = `${entryMonth}-01`;
    const nextMonth = new Date(
      parseInt(entryMonth.split('-')[0]),
      parseInt(entryMonth.split('-')[1]),
      1
    );
    const monthEnd = nextMonth.toISOString().split('T')[0];

    const [goalsResult, monthExpensesResult] = await Promise.all([
      supabase
        .from('goals')
        .select('*')
        .eq('user_id', typedEntry.user_id)
        .eq('is_active', true),
      supabase
        .from('expenses')
        .select('*')
        .eq('user_id', typedEntry.user_id)
        .gte('expense_date', monthStart)
        .lt('expense_date', monthEnd),
    ]);

    const allGoals = (goalsResult.data ?? []) as Goal[];
    const monthExpenses = (monthExpensesResult.data ?? []) as Expense[];

    const goalProgress: GoalWithProgress[] = allGoals.map((goal) => {
      const relevant = goal.category
        ? monthExpenses.filter((e) => e.category === goal.category)
        : monthExpenses;
      const current = relevant.reduce((sum, e) => sum + e.amount, 0);
      return { goal, current };
    });

    setGoals(goalProgress);

    // AI reflection from journal text (last paragraph or nudge)
    if (typedEntry.journal_text) {
      const paragraphs = typedEntry.journal_text.split('\n\n');
      const lastParagraph = paragraphs[paragraphs.length - 1];
      if (
        lastParagraph &&
        (lastParagraph.toLowerCase().includes('reflect') ||
          lastParagraph.toLowerCase().includes('notice') ||
          lastParagraph.toLowerCase().includes('consider'))
      ) {
        setAiReflection(lastParagraph);
      }
    }

    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchEntry();
  }, [fetchEntry]);

  const handleWrapUp = useCallback(async () => {
    await wrapUpDay();
    await fetchEntry();
  }, [wrapUpDay, fetchEntry]);

  const handleShare = useCallback(async () => {
    if (!entry) return;
    try {
      await Share.share({
        message: `${entry.title ?? 'My day'} — shared from Mento`,
        url: `https://mento.app/share/${entry.share_token}`,
      });
    } catch {
      // User cancelled or share failed
    }
  }, [entry]);

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator color={accent.green} />
      </ThemedView>
    );
  }

  if (!entry) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText variant="body" color="textMuted">
          Entry not found
        </ThemedText>
      </ThemedView>
    );
  }

  const formattedDate = new Date(entry.entry_date + 'T00:00:00').toLocaleDateString(
    undefined,
    { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
  );

  const photoCount = captures.filter((c) => c.raw_url).length;
  const expenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  const activities: string[] = [];
  for (const cap of captures) {
    if (cap.extracted_data?.activity && !activities.includes(cap.extracted_data.activity)) {
      activities.push(cap.extracted_data.activity);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Date + Title */}
        <View style={styles.header}>
          <ThemedText variant="caption" color="textSecondary">
            {formattedDate}
          </ThemedText>
          {entry.title && (
            <ThemedText style={[fonts.journalTitleLg, styles.title, { color: theme.text }]}>
              {entry.title}
            </ThemedText>
          )}
        </View>

        {/* Meta */}
        <View style={styles.meta}>
          <ThemedText variant="caption" color="textMuted">
            {photoCount} photo{photoCount !== 1 ? 's' : ''}
            {'  \u00B7  '}
            {format(expenseTotal)} spent
          </ThemedText>
        </View>

        {/* Done state: Collage + Journal text */}
        {entry.status === 'done' && (
          <>
            <View style={styles.collageWrapper}>
              <CollageView captures={captures} layoutJson={entry.layout_json} />
            </View>

            {entry.journal_text && (
              <View style={styles.journalTextContainer}>
                <ThemedText
                  style={[
                    { fontFamily: 'Georgia', fontSize: 16, lineHeight: 28, color: theme.text },
                  ]}
                >
                  {entry.journal_text}
                </ThemedText>
              </View>
            )}
          </>
        )}

        {/* Open state: Timeline + Wrap up */}
        {entry.status === 'open' && (
          <>
            <View style={styles.section}>
              <CaptureTimeline captures={captures} expenses={expenses} />
            </View>

            <Pressable
              onPress={handleWrapUp}
              style={[styles.wrapUpButton, { backgroundColor: accent.green }]}
            >
              <ThemedText variant="body" style={styles.wrapUpText}>
                Wrap up my day
              </ThemedText>
            </Pressable>
          </>
        )}

        {/* Expenses section */}
        {expenses.length > 0 && (
          <View style={styles.section}>
            <ThemedText
              variant="sectionHead"
              color="textSecondary"
              style={styles.sectionLabel}
            >
              EXPENSES
            </ThemedText>
            {expenses.map((expense) => (
              <View
                key={expense.id}
                style={[styles.expenseRow, { borderBottomColor: theme.borderLight }]}
              >
                <ThemedText variant="bodySmall" color="text" style={styles.expenseMerchant}>
                  {expense.merchant ?? 'Unknown'}
                </ThemedText>
                <View style={[styles.leaderLine, { borderBottomColor: theme.textMuted }]} />
                <ThemedText variant="amountSm" color="text">
                  {format(expense.amount)}
                </ThemedText>
              </View>
            ))}
            <View style={styles.expenseTotalRow}>
              <ThemedText variant="bodySmall" color="textSecondary">
                Total
              </ThemedText>
              <ThemedText variant="amountSm" color="text">
                {format(expenseTotal)}
              </ThemedText>
            </View>
          </View>
        )}

        {/* Activity tags */}
        {activities.length > 0 && (
          <View style={styles.section}>
            <ThemedText
              variant="sectionHead"
              color="textSecondary"
              style={styles.sectionLabel}
            >
              ACTIVITIES
            </ThemedText>
            <View style={styles.tagsContainer}>
              {activities.map((activity) => (
                <View
                  key={activity}
                  style={[styles.tag, { borderColor: theme.border }]}
                >
                  <ThemedText variant="bodySmall" color="textSecondary">
                    {activity}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Goals progress */}
        {goals.length > 0 && (
          <View style={styles.section}>
            <ThemedText
              variant="sectionHead"
              color="textSecondary"
              style={styles.sectionLabel}
            >
              GOALS
            </ThemedText>
            {goals.map(({ goal, current }) => {
              const percentage = goal.amount > 0 ? (current / goal.amount) * 100 : 0;
              const clampedWidth = Math.min(percentage, 100);
              const barColor = current > goal.amount ? accent.burgundy : accent.green;
              const label = goal.category
                ? `${goal.category.charAt(0).toUpperCase()}${goal.category.slice(1)}`
                : 'Budget';

              return (
                <View key={goal.id} style={styles.goalRow}>
                  <View style={styles.goalLabelRow}>
                    <ThemedText variant="bodySmall" color="text">
                      {label}
                    </ThemedText>
                    <ThemedText variant="caption" color="textSecondary">
                      {format(current)} / {format(goal.amount)}
                    </ThemedText>
                  </View>
                  <View style={[styles.goalBarTrack, { backgroundColor: theme.surfaceAlt }]}>
                    <View
                      style={[
                        styles.goalBarFill,
                        { width: `${clampedWidth}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* AI Nudge reflection */}
        {aiReflection && (
          <View style={styles.section}>
            <AINudge text={aiReflection} />
          </View>
        )}

        {/* Share button */}
        {entry.status === 'done' && (
          <View style={styles.section}>
            <Pressable
              onPress={handleShare}
              style={[styles.shareButton, { borderColor: theme.border }]}
            >
              <ThemedText variant="body" color="text">
                Share this entry
              </ThemedText>
            </Pressable>
          </View>
        )}
      </ScrollView>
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
  scrollContent: {
    paddingBottom: 60,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
  },
  title: {
    marginTop: 8,
  },
  meta: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
  },
  collageWrapper: {
    width: '100%',
    marginBottom: 20,
  },
  journalTextContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionLabel: {
    marginBottom: 12,
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  expenseMerchant: {
    flexShrink: 0,
  },
  leaderLine: {
    flex: 1,
    borderBottomWidth: 1,
    borderStyle: 'dotted',
    marginHorizontal: 8,
    marginBottom: 4,
  },
  expenseTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginTop: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  goalRow: {
    marginBottom: 14,
  },
  goalLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  goalBarTrack: {
    height: 3,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: 3,
    borderRadius: 1.5,
  },
  wrapUpButton: {
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  wrapUpText: {
    color: '#FFFFFF',
  },
  shareButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
});
