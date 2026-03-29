import { useCallback } from 'react';
import { useUserStore } from '../store/userStore';
import { formatAmount } from '../lib/currency';

export function useCurrency() {
  const profile = useUserStore((s) => s.profile);
  const symbol = profile?.currency_symbol ?? '$';
  const code = profile?.currency_code ?? 'SGD';

  const format = useCallback(
    (amount: number): string => formatAmount(amount, symbol),
    [symbol]
  );

  return { symbol, code, format };
}
