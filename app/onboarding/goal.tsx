import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';
import { supabase } from '../../lib/supabase';
import { useUserStore } from '../../store/userStore';
import type { GoalType, ExpenseCategory } from '../../types';

const CATEGORIES: ExpenseCategory[] = [
  'food',
  'transport',
  'shopping',
  'health',
  'entertainment',
  'other',
];

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: 'Food',
  transport: 'Transport',
  shopping: 'Shopping',
  health: 'Health',
  entertainment: 'Entertainment',
  other: 'Other',
};

export default function OnboardingGoalScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const setHasOnboarded = useUserStore((s) => s.setHasOnboarded);

  const [selectedType, setSelectedType] = useState<GoalType | null>(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [loading, setLoading] = useState(false);

  const handleDone = async (): Promise<void> => {
    if (!selectedType || !amount || !profile) {
      setHasOnboarded(true);
      router.replace('/(tabs)');
      return;
    }

    setLoading(true);
    try {
      await supabase.from('goals').insert({
        user_id: profile.id,
        type: selectedType,
        category: selectedType === 'spend_limit' ? category : null,
        amount: parseFloat(amount),
        period: 'monthly',
        is_active: true,
        ai_suggested: false,
      });
    } catch {
      // continue to main app even if goal insert fails
    } finally {
      setHasOnboarded(true);
      setLoading(false);
      router.replace('/(tabs)');
    }
  };

  const handleSkip = (): void => {
    setHasOnboarded(true);
    router.replace('/(tabs)');
  };

  const styles = getStyles(theme, accent);

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.container}>
        <ThemedText style={styles.heading}>
          What's one thing you'd like to track?
        </ThemedText>

        <TouchableOpacity
          style={[
            styles.optionCard,
            selectedType === 'spend_limit' && styles.optionCardSelected,
          ]}
          onPress={() => setSelectedType('spend_limit')}
          activeOpacity={0.8}
        >
          <ThemedText
            style={[
              styles.optionTitle,
              selectedType === 'spend_limit' && styles.optionTitleSelected,
            ]}
          >
            Keep spending under X per month
          </ThemedText>
          <ThemedText color="textSecondary" style={styles.optionSubtitle}>
            Set a monthly limit for a category
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.optionCard,
            selectedType === 'savings' && styles.optionCardSelected,
          ]}
          onPress={() => setSelectedType('savings')}
          activeOpacity={0.8}
        >
          <ThemedText
            style={[
              styles.optionTitle,
              selectedType === 'savings' && styles.optionTitleSelected,
            ]}
          >
            Save X by a date
          </ThemedText>
          <ThemedText color="textSecondary" style={styles.optionSubtitle}>
            Set a savings target to work towards
          </ThemedText>
        </TouchableOpacity>

        {selectedType !== null && (
          <View style={styles.detailsContainer}>
            <TextInput
              style={styles.amountInput}
              placeholder="Amount"
              placeholderTextColor={theme.textMuted}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            {selectedType === 'spend_limit' && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.pillsScroll}
                contentContainerStyle={styles.pillsContent}
              >
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.pill,
                      category === cat && styles.pillSelected,
                    ]}
                    onPress={() => setCategory(cat)}
                    activeOpacity={0.7}
                  >
                    <ThemedText
                      style={[
                        styles.pillText,
                        category === cat && styles.pillTextSelected,
                      ]}
                    >
                      {CATEGORY_LABELS[cat]}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.doneButton}
            onPress={handleDone}
            disabled={loading}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.doneButtonText}>Done</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSkip}
            style={styles.skipContainer}
            activeOpacity={0.7}
          >
            <ThemedText color="textSecondary" style={styles.skipText}>
              Skip
            </ThemedText>
          </TouchableOpacity>
        </View>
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
    container: {
      flex: 1,
      paddingHorizontal: 16,
    },
    heading: {
      fontFamily: 'Georgia',
      fontSize: 26,
      fontStyle: 'italic',
      color: theme.text,
      marginTop: 40,
      marginBottom: 32,
    },
    optionCard: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      padding: 16,
      marginBottom: 12,
    },
    optionCardSelected: {
      borderColor: accent.green,
      backgroundColor: theme.surface,
    },
    optionTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.text,
      marginBottom: 4,
    },
    optionTitleSelected: {
      color: accent.green,
    },
    optionSubtitle: {
      fontSize: 13,
    },
    detailsContainer: {
      marginTop: 8,
    },
    amountInput: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.text,
      backgroundColor: theme.surface,
    },
    pillsScroll: {
      marginTop: 12,
    },
    pillsContent: {
      gap: 8,
    },
    pill: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    pillSelected: {
      borderColor: accent.green,
      backgroundColor: accent.greenLight,
    },
    pillText: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    pillTextSelected: {
      color: accent.green,
      fontWeight: '500',
    },
    footer: {
      flex: 1,
      justifyContent: 'flex-end',
      marginBottom: 24,
    },
    doneButton: {
      backgroundColor: accent.green,
      borderRadius: 8,
      paddingVertical: 14,
      alignItems: 'center',
    },
    doneButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    skipContainer: {
      alignItems: 'center',
      marginTop: 16,
    },
    skipText: {
      fontSize: 14,
    },
  });
