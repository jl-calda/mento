import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { fonts } from '../../constants/fonts';
import { CollageView } from './CollageView';
import { DayEntry, Capture } from '../../types';

interface JournalCardProps {
  entry: DayEntry;
  captures: Capture[];
  onPress: () => void;
}

export function JournalCard({ entry, captures, onPress }: JournalCardProps): React.JSX.Element {
  const { theme } = useTheme();
  const { format } = useCurrency();

  const isToday = entry.entry_date === todayDateString();
  const isOpen = entry.status === 'open';

  if (isToday && isOpen && captures.length === 0) {
    return (
      <TouchableOpacity
        style={[styles.card, { borderBottomColor: theme.borderLight }]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <ThemedText variant="bodySmall" color="textMuted">
          Tap + to capture your first moment today
        </ThemedText>
      </TouchableOpacity>
    );
  }

  if (isToday && isOpen) {
    return (
      <TouchableOpacity
        style={[styles.card, { borderBottomColor: theme.borderLight }]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.openRow}>
          <ThemedText variant="bodySmall" color="textSecondary">
            {captures.length} capture{captures.length !== 1 ? 's' : ''}
          </ThemedText>
          <ThemedText variant="amountSm" color="text">
            {format(entry.total_spent)}
          </ThemedText>
        </View>
        <ThemedText variant="caption" color="textMuted" style={styles.timeSince}>
          {timeSinceLastCapture(captures)}
        </ThemedText>
      </TouchableOpacity>
    );
  }

  // Past / done entries
  return (
    <TouchableOpacity
      style={[styles.card, { borderBottomColor: theme.borderLight }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {captures.length > 0 && (
        <View style={styles.thumbnailWrapper}>
          <CollageView captures={captures} layoutJson={entry.layout_json} />
        </View>
      )}
      {entry.title && (
        <ThemedText
          style={[fonts.journalTitle, styles.title, { color: theme.text }]}
          numberOfLines={2}
        >
          {entry.title}
        </ThemedText>
      )}
      <View style={styles.metaRow}>
        <ThemedText variant="caption" color="textSecondary">
          {formatDate(entry.entry_date)}
        </ThemedText>
        <ThemedText variant="amountSm" color="text">
          {format(entry.total_spent)}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

function todayDateString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function timeSinceLastCapture(captures: Capture[]): string {
  if (captures.length === 0) return '';

  const latest = captures.reduce((a, b) =>
    new Date(a.captured_at) > new Date(b.captured_at) ? a : b
  );

  const diffMs = Date.now() - new Date(latest.captured_at).getTime();
  const mins = Math.floor(diffMs / 60000);

  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  thumbnailWrapper: {
    marginBottom: 10,
  },
  title: {
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  openRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeSince: {
    marginTop: 4,
  },
});
