import React, { useState } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  View,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useUserStore } from '../../store/userStore';
import { useThemeStore } from '../../store/themeStore';
import { useSubscription } from '../../hooks/useSubscription';
import { supabase } from '../../lib/supabase';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';
import { JournalStyle, ThemeName } from '../../types';

const JOURNAL_STYLES: JournalStyle[] = ['diary', 'log', 'story', 'poetic'];

const NOTIFICATION_KEYS = [
  { key: 'morningNudge', label: 'Morning nudge' },
  { key: 'dailyWrapUp', label: 'Daily wrap-up' },
  { key: 'goalOverspend', label: 'Goal overspend alert' },
  { key: 'friendShares', label: 'Friend shares' },
] as const;

export default function SettingsScreen(): React.JSX.Element {
  const { theme, accent, themeName, setTheme } = useTheme();
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const setProfile = useUserStore((s) => s.setProfile);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);
  const setHasOnboarded = useUserStore((s) => s.setHasOnboarded);
  const { isPro } = useSubscription();
  const router = useRouter();

  const [currencyCode, setCurrencyCode] = useState(profile?.currency_code ?? 'USD');
  const [currencySymbol, setCurrencySymbol] = useState(profile?.currency_symbol ?? '$');
  const [journalStyle, setJournalStyle] = useState<JournalStyle>(
    profile?.journal_style ?? 'diary',
  );
  const [notifications, setNotifications] = useState({
    morningNudge: true,
    dailyWrapUp: true,
    goalOverspend: true,
    friendShares: true,
  });

  const styles = getStyles(theme, accent);

  const handleThemeToggle = (name: ThemeName) => {
    setTheme(name);
    updateProfile({ theme: name });
  };

  const handleJournalStylePick = (style: JournalStyle) => {
    setJournalStyle(style);
    updateProfile({ journal_style: style });
  };

  const handleCurrencySave = () => {
    updateProfile({ currency_code: currencyCode, currency_symbol: currencySymbol });
  };

  const handleNotificationToggle = (key: string) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          setProfile(null);
          setIsAuthenticated(false);
          setHasOnboarded(false);
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const displayName = profile?.display_name ?? 'User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ThemedText variant="journalTitle" style={styles.screenTitle}>
            Settings
          </ThemedText>

          {/* Profile Section */}
          <TouchableOpacity
            style={styles.profileRow}
            onPress={() => router.push('/settings/profile')}
            activeOpacity={0.7}
          >
            <View style={styles.avatar}>
              <ThemedText style={styles.avatarText}>{initial}</ThemedText>
            </View>
            <View style={styles.profileInfo}>
              <ThemedText variant="body" style={styles.profileName}>
                {displayName}
              </ThemedText>
              <ThemedText variant="bodySmall" color="textSecondary">
                Edit profile
              </ThemedText>
            </View>
          </TouchableOpacity>

          <View style={styles.separator} />

          {/* Theme Toggle */}
          <View style={styles.section}>
            <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
              Theme
            </ThemedText>
            <View style={styles.pillRow}>
              {(['cream', 'white'] as ThemeName[]).map((name) => (
                <TouchableOpacity
                  key={name}
                  style={[
                    styles.pill,
                    themeName === name && styles.pillActive,
                  ]}
                  onPress={() => handleThemeToggle(name)}
                  activeOpacity={0.7}
                >
                  <ThemedText
                    variant="bodySmall"
                    style={themeName === name ? styles.pillTextActive : undefined}
                  >
                    {name}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.separator} />

          {/* Journal Style Picker */}
          <View style={styles.section}>
            <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
              Journal Style
            </ThemedText>
            <View style={styles.pillRow}>
              {JOURNAL_STYLES.map((style) => (
                <TouchableOpacity
                  key={style}
                  style={[
                    styles.pill,
                    journalStyle === style && styles.pillActive,
                  ]}
                  onPress={() => handleJournalStylePick(style)}
                  activeOpacity={0.7}
                >
                  <ThemedText
                    variant="bodySmall"
                    style={journalStyle === style ? styles.pillTextActive : undefined}
                  >
                    {style}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.separator} />

          {/* Currency Override */}
          <View style={styles.section}>
            <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
              Currency Override
            </ThemedText>
            <View style={styles.currencyRow}>
              <TextInput
                style={styles.currencyInput}
                value={currencyCode}
                onChangeText={setCurrencyCode}
                placeholder="USD"
                placeholderTextColor={theme.textMuted}
                maxLength={3}
                autoCapitalize="characters"
                onBlur={handleCurrencySave}
              />
              <TextInput
                style={[styles.currencyInput, styles.currencySymbolInput]}
                value={currencySymbol}
                onChangeText={setCurrencySymbol}
                placeholder="$"
                placeholderTextColor={theme.textMuted}
                maxLength={3}
                onBlur={handleCurrencySave}
              />
            </View>
          </View>

          <View style={styles.separator} />

          {/* Subscription Status */}
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push('/settings/subscription')}
            activeOpacity={0.7}
          >
            <ThemedText variant="body">Subscription</ThemedText>
            <View style={styles.rowRight}>
              <View style={[styles.badge, isPro ? styles.badgePro : styles.badgeFree]}>
                <ThemedText variant="caption" style={styles.badgeText}>
                  {isPro ? 'Pro' : 'Free'}
                </ThemedText>
              </View>
              <ThemedText color="textMuted" style={styles.chevron}>
                {'>'}
              </ThemedText>
            </View>
          </TouchableOpacity>

          <View style={styles.separator} />

          {/* Notifications */}
          <View style={styles.section}>
            <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
              Notifications
            </ThemedText>
            {NOTIFICATION_KEYS.map(({ key, label }) => (
              <View key={key} style={styles.switchRow}>
                <ThemedText variant="body">{label}</ThemedText>
                <Switch
                  value={notifications[key]}
                  onValueChange={() => handleNotificationToggle(key)}
                  trackColor={{ false: theme.border, true: accent.green }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ))}
          </View>

          <View style={styles.separator} />

          {/* Friends Management */}
          <TouchableOpacity style={styles.row} activeOpacity={0.7}>
            <ThemedText variant="body">Friends</ThemedText>
            <ThemedText color="textMuted" style={styles.chevron}>
              {'>'}
            </ThemedText>
          </TouchableOpacity>

          <View style={styles.separator} />

          {/* Export */}
          <TouchableOpacity style={styles.row} activeOpacity={0.7}>
            <View style={styles.rowLeft}>
              <ThemedText variant="body">Export as PDF</ThemedText>
              {!isPro && (
                <View style={styles.proBadge}>
                  <ThemedText variant="caption" style={styles.proBadgeText}>
                    Pro
                  </ThemedText>
                </View>
              )}
            </View>
            <ThemedText color="textMuted" style={styles.chevron}>
              {'>'}
            </ThemedText>
          </TouchableOpacity>

          <View style={styles.separator} />

          {/* Privacy & Data Deletion */}
          <TouchableOpacity style={styles.row} activeOpacity={0.7}>
            <ThemedText variant="body">Privacy & data deletion</ThemedText>
            <ThemedText color="textMuted" style={styles.chevron}>
              {'>'}
            </ThemedText>
          </TouchableOpacity>

          <View style={styles.separator} />

          {/* Sign Out */}
          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
            activeOpacity={0.7}
          >
            <ThemedText style={styles.signOutText}>Sign out</ThemedText>
          </TouchableOpacity>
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
    screenTitle: {
      color: theme.text,
      marginTop: 16,
      marginBottom: 24,
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.text,
    },
    profileInfo: {
      marginLeft: 12,
    },
    profileName: {
      fontWeight: '600',
      color: theme.text,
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
      marginBottom: 10,
    },
    pillRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    pill: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    pillActive: {
      backgroundColor: accent.green,
      borderColor: accent.green,
    },
    pillTextActive: {
      color: '#FFFFFF',
    },
    currencyRow: {
      flexDirection: 'row',
      gap: 12,
    },
    currencyInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 15,
      color: theme.text,
      backgroundColor: theme.surface,
    },
    currencySymbolInput: {
      flex: 0.5,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    rowRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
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
    proBadge: {
      backgroundColor: accent.gold,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 8,
    },
    proBadgeText: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    chevron: {
      fontSize: 16,
    },
    switchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
    },
    signOutButton: {
      marginTop: 16,
      paddingVertical: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: accent.burgundy,
      alignItems: 'center',
    },
    signOutText: {
      color: accent.burgundy,
      fontSize: 16,
      fontWeight: '600',
    },
  });
