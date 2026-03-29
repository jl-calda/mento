import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../../hooks/useTheme';
import { useJournal } from '../../../hooks/useJournal';
import { useUserStore } from '../../../store/userStore';
import { JournalCard } from '../../../components/journal/JournalCard';
import { CaptureButton } from '../../../components/shared/CaptureButton';
import { ThemedText } from '../../../components/shared/ThemedText';
import { ThemedView } from '../../../components/shared/ThemedView';
import { fonts } from '../../../constants/fonts';
import { supabase } from '../../../lib/supabase';
import { DayEntry, Capture } from '../../../types';

interface PastEntry {
  entry: DayEntry;
  captures: Capture[];
}

interface FriendEntry {
  entry: DayEntry;
  displayName: string;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function JournalFeedScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const {
    todayEntry,
    todayCaptures,
    fetchTodayEntry,
  } = useJournal();
  const profile = useUserStore((s) => s.profile);
  const router = useRouter();

  const [pastEntries, setPastEntries] = useState<PastEntry[]>([]);
  const [friendEntries, setFriendEntries] = useState<FriendEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const firstName = profile?.display_name?.split(' ')[0] ?? '';

  const fetchPastEntries = useCallback(async () => {
    if (!profile) return;

    const today = new Date().toISOString().split('T')[0];
    const { data: entries } = await supabase
      .from('day_entries')
      .select('*')
      .eq('user_id', profile.id)
      .neq('entry_date', today)
      .order('entry_date', { ascending: false })
      .limit(20);

    if (!entries || entries.length === 0) {
      setPastEntries([]);
      return;
    }

    const entryIds = entries.map((e: DayEntry) => e.id);
    const { data: captures } = await supabase
      .from('captures')
      .select('*')
      .in('day_entry_id', entryIds);

    const capturesByEntry = new Map<string, Capture[]>();
    for (const cap of (captures ?? []) as Capture[]) {
      const existing = capturesByEntry.get(cap.day_entry_id) ?? [];
      existing.push(cap);
      capturesByEntry.set(cap.day_entry_id, existing);
    }

    setPastEntries(
      (entries as DayEntry[]).map((entry) => ({
        entry,
        captures: capturesByEntry.get(entry.id) ?? [],
      }))
    );
  }, [profile]);

  const fetchFriendEntries = useCallback(async () => {
    if (!profile) return;

    const { data: friendships } = await supabase
      .from('friendships')
      .select('requester_id, addressee_id')
      .eq('status', 'accepted')
      .or(`requester_id.eq.${profile.id},addressee_id.eq.${profile.id}`);

    if (!friendships || friendships.length === 0) {
      setFriendEntries([]);
      return;
    }

    const friendIds = friendships.map((f: { requester_id: string; addressee_id: string }) =>
      f.requester_id === profile.id ? f.addressee_id : f.requester_id
    );

    const { data: entries } = await supabase
      .from('day_entries')
      .select('*')
      .in('user_id', friendIds)
      .eq('is_public', true)
      .eq('status', 'done')
      .order('entry_date', { ascending: false })
      .limit(10);

    if (!entries || entries.length === 0) {
      setFriendEntries([]);
      return;
    }

    const userIds = [...new Set((entries as DayEntry[]).map((e) => e.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, display_name')
      .in('id', userIds);

    const nameMap = new Map<string, string>();
    for (const p of profiles ?? []) {
      nameMap.set(p.id, p.display_name ?? 'Friend');
    }

    setFriendEntries(
      (entries as DayEntry[]).map((entry) => ({
        entry,
        displayName: nameMap.get(entry.user_id) ?? 'Friend',
      }))
    );
  }, [profile]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([
      fetchTodayEntry(),
      fetchPastEntries(),
      fetchFriendEntries(),
    ]);
    setLoading(false);
  }, [fetchTodayEntry, fetchPastEntries, fetchFriendEntries]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      fetchTodayEntry(),
      fetchPastEntries(),
      fetchFriendEntries(),
    ]);
    setRefreshing(false);
  }, [fetchTodayEntry, fetchPastEntries, fetchFriendEntries]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const navigateToEntry = useCallback(
    (id: string) => {
      router.push(`/(tabs)/journal/${id}`);
    },
    [router]
  );

  const renderHeader = () => (
    <View>
      {/* Greeting */}
      <View style={styles.greetingContainer}>
        <ThemedText
          style={[fonts.journalTitleLg, { color: theme.text }]}
        >
          {getGreeting()}
          {firstName ? `, ${firstName}` : ''}
        </ThemedText>
      </View>

      {/* Today's card */}
      <View style={styles.todaySection}>
        <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
          TODAY
        </ThemedText>
        {todayEntry ? (
          <JournalCard
            entry={todayEntry}
            captures={todayCaptures}
            onPress={() => navigateToEntry(todayEntry.id)}
          />
        ) : (
          <View style={styles.emptyState}>
            <ThemedText
              style={[
                fonts.journalTitle,
                styles.emptyText,
                { color: theme.textMuted },
              ]}
            >
              Tap + to capture your first moment today
            </ThemedText>
          </View>
        )}
      </View>

      {/* Past entries heading */}
      {pastEntries.length > 0 && (
        <ThemedText
          variant="sectionHead"
          color="textSecondary"
          style={styles.sectionLabel}
        >
          PAST ENTRIES
        </ThemedText>
      )}
    </View>
  );

  const renderFooter = () => {
    if (friendEntries.length === 0) return null;

    return (
      <View style={styles.friendsSection}>
        <ThemedText
          variant="sectionHead"
          color="textSecondary"
          style={styles.sectionLabel}
        >
          FRIENDS
        </ThemedText>
        {friendEntries.map((item) => (
          <View
            key={item.entry.id}
            style={[styles.friendCard, { borderBottomColor: theme.borderLight }]}
          >
            <ThemedText variant="bodySmall" color="textSecondary">
              {item.displayName}
            </ThemedText>
            {item.entry.title && (
              <ThemedText
                style={[fonts.journalTitle, { color: theme.text }]}
                numberOfLines={1}
              >
                {item.entry.title}
              </ThemedText>
            )}
            <ThemedText variant="caption" color="textMuted">
              {new Date(item.entry.entry_date + 'T00:00:00').toLocaleDateString(
                undefined,
                { month: 'short', day: 'numeric' }
              )}
            </ThemedText>
          </View>
        ))}
      </View>
    );
  };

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
        data={pastEntries}
        keyExtractor={(item) => item.entry.id}
        renderItem={({ item }) => (
          <View style={styles.content}>
            <JournalCard
              entry={item.entry}
              captures={item.captures}
              onPress={() => navigateToEntry(item.entry.id)}
            />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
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
      <CaptureButton />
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
    paddingBottom: 120,
  },
  greetingContainer: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 24,
  },
  todaySection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionLabel: {
    paddingHorizontal: 16,
    marginBottom: 8,
    marginTop: 16,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 16,
  },
  friendsSection: {
    marginTop: 32,
    paddingBottom: 16,
  },
  friendCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});
