import { Capture, Expense, JournalStyle, LayoutJSON } from '../types';
import { supabase } from './supabase';
import { edgeFunctionUrl, API } from '../constants/api';

export interface JournalResult {
  title: string;
  journal_text: string;
  layout_json: LayoutJSON;
}

export async function generateJournalEntry(
  dayEntryId: string,
  captures: Capture[],
  expenses: Expense[],
  journalStyle: JournalStyle,
  userName: string
): Promise<JournalResult> {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  const response = await fetch(edgeFunctionUrl(API.EDGE_FUNCTIONS.WRAP_UP_DAY), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      day_entry_id: dayEntryId,
      captures: captures.map((c) => c.extracted_data),
      total_spent: expenses.reduce((sum, e) => sum + e.amount, 0),
      journal_style: journalStyle,
      user_name: userName,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate journal entry');
  }

  return response.json();
}
