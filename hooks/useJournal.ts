import { useCallback, useEffect } from 'react';
import { useJournalStore } from '../store/journalStore';
import { useUserStore } from '../store/userStore';
import { supabase } from '../lib/supabase';
import { DayEntry, Capture, Expense } from '../types';

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function useJournal() {
  const {
    todayEntry,
    todayCaptures,
    todayExpenses,
    setTodayEntry,
    setTodayCaptures,
    setTodayExpenses,
    addCapture,
    addExpense,
  } = useJournalStore();
  const profile = useUserStore((s) => s.profile);

  const fetchTodayEntry = useCallback(async () => {
    if (!profile) return;

    const today = getTodayDate();
    const { data } = await supabase
      .from('day_entries')
      .select('*')
      .eq('user_id', profile.id)
      .eq('entry_date', today)
      .single();

    if (data) {
      setTodayEntry(data as DayEntry);
      await fetchCaptures(data.id);
      await fetchExpenses(data.id);
    } else {
      setTodayEntry(null);
      setTodayCaptures([]);
      setTodayExpenses([]);
    }
  }, [profile]);

  const fetchCaptures = useCallback(async (dayEntryId: string) => {
    const { data } = await supabase
      .from('captures')
      .select('*')
      .eq('day_entry_id', dayEntryId)
      .order('captured_at', { ascending: true });

    if (data) {
      setTodayCaptures(data as Capture[]);
    }
  }, []);

  const fetchExpenses = useCallback(async (dayEntryId: string) => {
    const { data } = await supabase
      .from('expenses')
      .select('*')
      .eq('day_entry_id', dayEntryId)
      .order('created_at', { ascending: true });

    if (data) {
      setTodayExpenses(data as Expense[]);
    }
  }, []);

  const ensureTodayEntry = useCallback(async (): Promise<DayEntry | null> => {
    if (!profile) return null;

    if (todayEntry) return todayEntry;

    const today = getTodayDate();
    const { data, error } = await supabase
      .from('day_entries')
      .upsert(
        { user_id: profile.id, entry_date: today, status: 'open' },
        { onConflict: 'user_id,entry_date' }
      )
      .select()
      .single();

    if (data) {
      setTodayEntry(data as DayEntry);
      return data as DayEntry;
    }
    return null;
  }, [profile, todayEntry]);

  const wrapUpDay = useCallback(async () => {
    if (!todayEntry || !profile) return;

    setTodayEntry({ ...todayEntry, status: 'compiling' });

    try {
      const { generateJournalEntry } = await import('../lib/claude');
      const result = await generateJournalEntry(
        todayEntry.id,
        todayCaptures,
        todayExpenses,
        profile.journal_style,
        profile.display_name ?? 'Friend'
      );

      const { data } = await supabase
        .from('day_entries')
        .update({
          status: 'done',
          title: result.title,
          journal_text: result.journal_text,
          layout_json: result.layout_json,
        })
        .eq('id', todayEntry.id)
        .select()
        .single();

      if (data) {
        setTodayEntry(data as DayEntry);
      }
    } catch {
      setTodayEntry({ ...todayEntry, status: 'open' });
    }
  }, [todayEntry, todayCaptures, todayExpenses, profile]);

  return {
    todayEntry,
    todayCaptures,
    todayExpenses,
    fetchTodayEntry,
    ensureTodayEntry,
    wrapUpDay,
    addCapture,
    addExpense,
  };
}
