export type ThemeName = 'white' | 'cream';

export type JournalStyle = 'diary' | 'log' | 'story' | 'poetic';

export type CaptureType = 'photo' | 'voice' | 'manual';

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'health'
  | 'entertainment'
  | 'other';

export type GoalType = 'spend_limit' | 'savings';

export type GoalPeriod = 'weekly' | 'monthly';

export type DayEntryStatus = 'open' | 'compiling' | 'done';

export type FriendshipStatus = 'pending' | 'accepted';

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  theme: ThemeName;
  currency_code: string;
  currency_symbol: string;
  journal_style: JournalStyle;
  is_pro: boolean;
  created_at: string;
  updated_at: string;
}

export interface DayEntry {
  id: string;
  user_id: string;
  entry_date: string;
  status: DayEntryStatus;
  title: string | null;
  journal_text: string | null;
  collage_url: string | null;
  layout_json: LayoutJSON | null;
  total_spent: number;
  is_public: boolean;
  share_token: string;
  share_includes_expenses: boolean;
  share_includes_goals: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExtractedData {
  merchant: string | null;
  amount: number | null;
  currency_code: string | null;
  category: ExpenseCategory | null;
  activity: string | null;
  caption: string;
  confidence: number;
}

export interface Capture {
  id: string;
  day_entry_id: string;
  user_id: string;
  type: CaptureType;
  raw_url: string | null;
  transcript: string | null;
  extracted_data: ExtractedData | null;
  processed: boolean;
  captured_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  day_entry_id: string;
  capture_id: string | null;
  merchant: string | null;
  amount: number;
  currency_code: string;
  category: ExpenseCategory | null;
  notes: string | null;
  expense_date: string;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  type: GoalType;
  category: ExpenseCategory | null;
  amount: number;
  period: GoalPeriod;
  is_active: boolean;
  ai_suggested: boolean;
  created_at: string;
}

export interface Friendship {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
  created_at: string;
}

export interface LayoutJSON {
  hero_capture_id: string;
  supporting_capture_ids: string[];
  layout: 'magazine';
}

export interface CaptureQueueItem {
  localUri: string;
  type: CaptureType;
  status: 'pending' | 'uploading' | 'processing' | 'done' | 'error';
  captureId?: string;
  extractedData?: ExtractedData;
  error?: string;
}
