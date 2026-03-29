import { create } from 'zustand';
import { Capture, DayEntry, Expense, CaptureQueueItem } from '../types';

interface JournalState {
  todayEntry: DayEntry | null;
  todayCaptures: Capture[];
  todayExpenses: Expense[];
  captureQueue: CaptureQueueItem[];
  isProcessing: boolean;
  setTodayEntry: (entry: DayEntry | null) => void;
  setTodayCaptures: (captures: Capture[]) => void;
  addCapture: (capture: Capture) => void;
  setTodayExpenses: (expenses: Expense[]) => void;
  addExpense: (expense: Expense) => void;
  addToQueue: (item: CaptureQueueItem) => void;
  updateQueueItem: (localUri: string, update: Partial<CaptureQueueItem>) => void;
  removeFromQueue: (localUri: string) => void;
  setIsProcessing: (processing: boolean) => void;
}

export const useJournalStore = create<JournalState>((set) => ({
  todayEntry: null,
  todayCaptures: [],
  todayExpenses: [],
  captureQueue: [],
  isProcessing: false,
  setTodayEntry: (entry) => set({ todayEntry: entry }),
  setTodayCaptures: (captures) => set({ todayCaptures: captures }),
  addCapture: (capture) =>
    set((state) => ({ todayCaptures: [...state.todayCaptures, capture] })),
  setTodayExpenses: (expenses) => set({ todayExpenses: expenses }),
  addExpense: (expense) =>
    set((state) => ({ todayExpenses: [...state.todayExpenses, expense] })),
  addToQueue: (item) =>
    set((state) => ({ captureQueue: [...state.captureQueue, item] })),
  updateQueueItem: (localUri, update) =>
    set((state) => ({
      captureQueue: state.captureQueue.map((item) =>
        item.localUri === localUri ? { ...item, ...update } : item
      ),
    })),
  removeFromQueue: (localUri) =>
    set((state) => ({
      captureQueue: state.captureQueue.filter((item) => item.localUri !== localUri),
    })),
  setIsProcessing: (processing) => set({ isProcessing: processing }),
}));
