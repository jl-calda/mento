import { useCallback } from 'react';
import * as FileSystem from 'expo-file-system';
import { useJournalStore } from '../store/journalStore';
import { useUserStore } from '../store/userStore';
import { supabase } from '../lib/supabase';
import { processPhoto } from '../lib/gemini';
import { processVoiceMemo } from '../lib/whisper';
import { CaptureQueueItem, Capture, Expense, CaptureType } from '../types';
import { useJournal } from './useJournal';
import NetInfo from '@react-native-community/netinfo';

export function useCaptures() {
  const {
    captureQueue,
    addToQueue,
    updateQueueItem,
    removeFromQueue,
    isProcessing,
    setIsProcessing,
  } = useJournalStore();
  const profile = useUserStore((s) => s.profile);
  const { ensureTodayEntry, addCapture, addExpense } = useJournal();

  const processCapture = useCallback(
    async (localUri: string, type: CaptureType) => {
      if (!profile) return;

      const queueItem: CaptureQueueItem = {
        localUri,
        type,
        status: 'pending',
      };
      addToQueue(queueItem);

      const netState = await NetInfo.fetch();
      if (!netState.isConnected) {
        updateQueueItem(localUri, { status: 'pending' });
        return;
      }

      try {
        setIsProcessing(true);
        updateQueueItem(localUri, { status: 'uploading' });

        const entry = await ensureTodayEntry();
        if (!entry) throw new Error('Could not create day entry');

        const base64 = await FileSystem.readAsStringAsync(localUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        updateQueueItem(localUri, { status: 'processing' });

        let extractedData;
        let transcript: string | undefined;

        if (type === 'photo') {
          extractedData = await processPhoto(base64);
        } else if (type === 'voice') {
          const result = await processVoiceMemo(base64);
          extractedData = result.extracted;
          transcript = result.transcript;
        }

        const { data: captureRow } = await supabase
          .from('captures')
          .insert({
            day_entry_id: entry.id,
            user_id: profile.id,
            type,
            transcript,
            extracted_data: extractedData,
            processed: true,
          })
          .select()
          .single();

        if (captureRow) {
          addCapture(captureRow as Capture);
        }

        if (extractedData?.amount && captureRow) {
          const { data: expenseRow } = await supabase
            .from('expenses')
            .insert({
              user_id: profile.id,
              day_entry_id: entry.id,
              capture_id: captureRow.id,
              merchant: extractedData.merchant,
              amount: extractedData.amount,
              currency_code: extractedData.currency_code ?? profile.currency_code,
              category: extractedData.category,
              expense_date: new Date().toISOString().split('T')[0],
            })
            .select()
            .single();

          if (expenseRow) {
            addExpense(expenseRow as Expense);

            const newTotal =
              (useJournalStore.getState().todayEntry?.total_spent ?? 0) +
              extractedData.amount;
            await supabase
              .from('day_entries')
              .update({ total_spent: newTotal })
              .eq('id', entry.id);
          }
        }

        updateQueueItem(localUri, {
          status: 'done',
          extractedData,
          captureId: captureRow?.id,
        });

        setTimeout(() => removeFromQueue(localUri), 3000);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Something went wrong';
        updateQueueItem(localUri, { status: 'error', error: message });
      } finally {
        setIsProcessing(false);
      }
    },
    [profile, ensureTodayEntry]
  );

  const retryPending = useCallback(async () => {
    const pending = captureQueue.filter((item) => item.status === 'pending');
    for (const item of pending) {
      await processCapture(item.localUri, item.type);
    }
  }, [captureQueue, processCapture]);

  return {
    captureQueue,
    isProcessing,
    processCapture,
    retryPending,
  };
}
