import React, { useState } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useSubscription } from '../../hooks/useSubscription';
import { purchaseMonthly, purchaseYearly, restorePurchases } from '../../lib/revenuecat';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';

const PRO_FEATURES: string[] = [
  'Unlimited photo captures per day',
  'AI-powered journal generation',
  'Export journals as PDF',
  'Custom collage layouts',
  'Advanced spending insights',
  'Priority support',
];

export default function SubscriptionScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const { isPro, subscriptionInfo, refresh } = useSubscription();
  const router = useRouter();
  const [purchasing, setPurchasing] = useState(false);

  const styles = getStyles(theme, accent);

  const handlePurchase = async (type: 'monthly' | 'yearly') => {
    try {
      setPurchasing(true);
      const success = type === 'monthly' ? await purchaseMonthly() : await purchaseYearly();
      if (success) {
        await refresh();
        Alert.alert('Welcome to Pro!', 'You now have access to all Pro features.');
      }
    } catch {
      Alert.alert('Purchase failed', 'Something went wrong. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    try {
      setPurchasing(true);
      const success = await restorePurchases();
      if (success) {
        await refresh();
        Alert.alert('Restored', 'Your purchases have been restored.');
      } else {
        Alert.alert('No purchases found', 'We could not find any previous purchases.');
      }
    } catch {
      Alert.alert('Restore failed', 'Something went wrong. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <ThemedText variant="body" color="textSecondary" style={styles.backButton}>
              {'< Back'}
            </ThemedText>
          </TouchableOpacity>

          <ThemedText variant="journalTitle" style={styles.screenTitle}>
            Subscription
          </ThemedText>

          {/* Current Plan */}
          <View style={styles.planCard}>
            <ThemedText variant="sectionHead" color="textSecondary">
              Current Plan
            </ThemedText>
            <View style={styles.planRow}>
              <ThemedText variant="body" style={styles.planName}>
                {isPro ? 'Mento Pro' : 'Mento Free'}
              </ThemedText>
              <View style={[styles.badge, isPro ? styles.badgePro : styles.badgeFree]}>
                <ThemedText variant="caption" style={styles.badgeText}>
                  {isPro ? 'Active' : 'Free'}
                </ThemedText>
              </View>
            </View>
            {isPro && subscriptionInfo.expiresAt && (
              <ThemedText variant="bodySmall" color="textSecondary">
                {subscriptionInfo.willRenew ? 'Renews' : 'Expires'}{' '}
                {new Date(subscriptionInfo.expiresAt).toLocaleDateString()}
              </ThemedText>
            )}
          </View>

          <View style={styles.separator} />

          {/* Pro Features */}
          <View style={styles.section}>
            <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
              Pro Features
            </ThemedText>
            {PRO_FEATURES.map((feature) => (
              <View key={feature} style={styles.featureRow}>
                <ThemedText style={styles.checkmark}>{'\u2713'}</ThemedText>
                <ThemedText variant="body" style={styles.featureText}>
                  {feature}
                </ThemedText>
              </View>
            ))}
          </View>

          <View style={styles.separator} />

          {/* Pricing & Purchase */}
          {!isPro && (
            <View style={styles.section}>
              <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
                Choose a Plan
              </ThemedText>

              <TouchableOpacity
                style={styles.purchaseButton}
                onPress={() => handlePurchase('monthly')}
                activeOpacity={0.7}
                disabled={purchasing}
              >
                {purchasing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <ThemedText style={styles.purchaseButtonText}>Monthly</ThemedText>
                    <ThemedText style={styles.purchaseButtonPrice}>$6.99/mo</ThemedText>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.purchaseButton, styles.purchaseButtonYearly]}
                onPress={() => handlePurchase('yearly')}
                activeOpacity={0.7}
                disabled={purchasing}
              >
                {purchasing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <View>
                      <ThemedText style={styles.purchaseButtonText}>Yearly</ThemedText>
                      <ThemedText style={styles.purchaseButtonSavings}>Save 40%</ThemedText>
                    </View>
                    <ThemedText style={styles.purchaseButtonPrice}>$49.99/yr</ThemedText>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.restoreButton}
                onPress={handleRestore}
                activeOpacity={0.7}
                disabled={purchasing}
              >
                <ThemedText variant="bodySmall" color="textSecondary">
                  Restore purchases
                </ThemedText>
              </TouchableOpacity>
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
    scrollContent: {
      paddingHorizontal: 16,
      paddingBottom: 48,
    },
    backButton: {
      marginTop: 12,
      marginBottom: 4,
    },
    screenTitle: {
      color: theme.text,
      marginTop: 8,
      marginBottom: 24,
    },
    planCard: {
      paddingVertical: 16,
    },
    planRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 8,
    },
    planName: {
      fontWeight: '600',
      color: theme.text,
      fontSize: 18,
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
    },
    badgeFree: {
      backgroundColor: theme.surfaceAlt,
    },
    badgePro: {
      backgroundColor: accent.gold,
    },
    badgeText: {
      color: theme.text,
      fontWeight: '600',
    },
    separator: {
      height: 1,
      backgroundColor: theme.borderLight,
      marginVertical: 4,
    },
    section: {
      paddingVertical: 12,
    },
    sectionLabel: {
      marginBottom: 12,
    },
    featureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 6,
      gap: 10,
    },
    checkmark: {
      color: accent.green,
      fontSize: 16,
      fontWeight: '700',
    },
    featureText: {
      color: theme.text,
      flex: 1,
    },
    purchaseButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: accent.green,
      borderRadius: 10,
      paddingHorizontal: 20,
      paddingVertical: 16,
      marginBottom: 12,
    },
    purchaseButtonYearly: {
      backgroundColor: accent.navy,
    },
    purchaseButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    purchaseButtonPrice: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '500',
    },
    purchaseButtonSavings: {
      color: accent.gold,
      fontSize: 12,
      marginTop: 2,
    },
    restoreButton: {
      alignItems: 'center',
      paddingVertical: 14,
    },
  });
