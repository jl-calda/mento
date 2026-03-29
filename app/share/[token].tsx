import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';
import { fonts } from '../../constants/fonts';
import { DayEntry, Expense } from '../../types';

interface SharedData {
  entry: DayEntry;
  expenses: Expense[];
  isPro: boolean;
}

export default function SharedJournalScreen(): React.JSX.Element {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { theme, accent } = useTheme();
  const [data, setData] = useState<SharedData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const styles = getStyles(theme, accent);

  useEffect(() => {
    async function fetchSharedEntry() {
      if (!token) {
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const { data: entry, error: entryError } = await supabase
          .from('day_entries')
          .select('*')
          .eq('share_token', token)
          .eq('is_public', true)
          .single();

        if (entryError || !entry) {
          setError(true);
          setLoading(false);
          return;
        }

        let expenses: Expense[] = [];
        if (entry.share_includes_expenses) {
          const { data: expenseData } = await supabase
            .from('expenses')
            .select('*')
            .eq('day_entry_id', entry.id)
            .order('expense_date', { ascending: true });

          expenses = expenseData ?? [];
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('is_pro')
          .eq('id', entry.user_id)
          .single();

        setData({
          entry,
          expenses,
          isPro: profile?.is_pro ?? false,
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchSharedEntry();
  }, [token]);

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator color={theme.textSecondary} size="large" />
      </ThemedView>
    );
  }

  if (error || !data) {
    return (
      <ThemedView style={styles.centered}>
        <SafeAreaView style={styles.centered}>
          <ThemedText variant="journalTitle" style={styles.errorTitle}>
            Not found
          </ThemedText>
          <ThemedText variant="body" color="textSecondary" style={styles.errorBody}>
            This shared journal entry is no longer available.
          </ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const { entry, expenses, isPro } = data;
  const formattedDate = new Date(entry.entry_date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Collage Image */}
          {entry.collage_url && (
            <Image
              source={{ uri: entry.collage_url }}
              style={styles.collageImage}
              resizeMode="cover"
            />
          )}

          {/* Date */}
          <ThemedText variant="bodySmall" color="textSecondary" style={styles.date}>
            {formattedDate}
          </ThemedText>

          {/* Title */}
          {entry.title && (
            <ThemedText style={styles.title}>{entry.title}</ThemedText>
          )}

          {/* Journal Text */}
          {entry.journal_text && (
            <ThemedText variant="body" style={styles.journalText}>
              {entry.journal_text}
            </ThemedText>
          )}

          {/* Expenses */}
          {expenses.length > 0 && (
            <View style={styles.expensesSection}>
              <View style={styles.separator} />
              <ThemedText
                variant="sectionHead"
                color="textSecondary"
                style={styles.expensesLabel}
              >
                Expenses
              </ThemedText>
              {expenses.map((expense) => (
                <View key={expense.id} style={styles.expenseRow}>
                  <View style={styles.expenseInfo}>
                    <ThemedText variant="body">
                      {expense.merchant ?? 'Expense'}
                    </ThemedText>
                    {expense.category && (
                      <ThemedText variant="caption" color="textSecondary">
                        {expense.category}
                      </ThemedText>
                    )}
                  </View>
                  <ThemedText variant="amountSm" style={styles.expenseAmount}>
                    {expense.currency_code === 'USD' ? '$' : expense.currency_code + ' '}
                    {expense.amount.toFixed(2)}
                  </ThemedText>
                </View>
              ))}
            </View>
          )}

          {/* Footer */}
          {!isPro && (
            <View style={styles.footer}>
              <View style={styles.separator} />
              <ThemedText variant="bodySmall" color="textMuted" style={styles.footerText}>
                Made with Mento
              </ThemedText>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const getStyles = (
  theme: typeof themes.white,
  accent: typeof themes.accent,
) =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingBottom: 48,
    },
    collageImage: {
      width: '100%',
      height: 280,
      borderRadius: 12,
      marginTop: 16,
      marginBottom: 20,
      backgroundColor: theme.surfaceAlt,
    },
    date: {
      marginTop: 16,
      marginBottom: 8,
    },
    title: {
      fontFamily: 'Georgia',
      fontSize: 26,
      fontStyle: 'italic',
      color: theme.text,
      marginBottom: 16,
    },
    journalText: {
      color: theme.text,
      lineHeight: 26,
    },
    separator: {
      height: 1,
      backgroundColor: theme.borderLight,
      marginVertical: 4,
    },
    expensesSection: {
      marginTop: 24,
    },
    expensesLabel: {
      marginTop: 12,
      marginBottom: 10,
    },
    expenseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
    },
    expenseInfo: {
      flex: 1,
    },
    expenseAmount: {
      color: theme.text,
    },
    footer: {
      marginTop: 32,
    },
    footerText: {
      textAlign: 'center',
      marginTop: 16,
    },
    errorTitle: {
      color: theme.text,
      marginBottom: 8,
    },
    errorBody: {
      textAlign: 'center',
      paddingHorizontal: 32,
    },
  });
