import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useCurrency } from '../../hooks/useCurrency';
import { ThemedText } from '../shared/ThemedText';
import { Capture, Expense } from '../../types';

interface CaptureTimelineProps {
  captures: Capture[];
  expenses: Expense[];
}

export function CaptureTimeline({ captures, expenses }: CaptureTimelineProps): React.JSX.Element {
  const { theme } = useTheme();
  const { format } = useCurrency();

  const expenseByCapture = new Map<string, Expense>();
  for (const exp of expenses) {
    if (exp.capture_id) {
      expenseByCapture.set(exp.capture_id, exp);
    }
  }

  const sorted = [...captures].sort(
    (a, b) => new Date(a.captured_at).getTime() - new Date(b.captured_at).getTime()
  );

  if (sorted.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <ThemedText variant="bodySmall" color="textMuted">
          No captures yet
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {sorted.map((capture, index) => {
        const expense = expenseByCapture.get(capture.id);
        const description = getDescription(capture);
        const icon = capture.type === 'voice' ? '\u{1F3A4}' : '\u{1F4F7}';
        const time = formatTime(capture.captured_at);

        return (
          <View
            key={capture.id}
            style={[
              styles.item,
              index < sorted.length - 1 && { borderBottomColor: theme.borderLight, borderBottomWidth: 1 },
            ]}
          >
            <View style={styles.row}>
              <ThemedText variant="caption" color="textSecondary" style={styles.time}>
                {time}
              </ThemedText>
              <ThemedText style={styles.icon}>{icon}</ThemedText>
              <View style={styles.descriptionContainer}>
                <ThemedText variant="bodySmall" color="text" numberOfLines={2}>
                  {description}
                </ThemedText>
              </View>
              {expense && (
                <ThemedText variant="amountSm" color="text" style={styles.amount}>
                  {format(expense.amount)}
                </ThemedText>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function getDescription(capture: Capture): string {
  if (capture.extracted_data?.caption) {
    return capture.extracted_data.caption;
  }
  if (capture.transcript) {
    return capture.transcript;
  }
  if (capture.type === 'voice') {
    return 'Voice memo';
  }
  if (capture.type === 'photo') {
    return 'Photo';
  }
  return 'Manual entry';
}

function formatTime(isoString: string): string {
  const d = new Date(isoString);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'pm' : 'am';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m}${ampm}`;
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  item: {
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    width: 52,
  },
  icon: {
    fontSize: 14,
    marginRight: 8,
  },
  descriptionContainer: {
    flex: 1,
  },
  amount: {
    marginLeft: 8,
  },
});
