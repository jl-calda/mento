import { Platform, NativeModules } from 'react-native';

interface CurrencyInfo {
  code: string;
  symbol: string;
}

const CURRENCY_MAP: Record<string, CurrencyInfo> = {
  US: { code: 'USD', symbol: '$' },
  SG: { code: 'SGD', symbol: '$' },
  GB: { code: 'GBP', symbol: '£' },
  EU: { code: 'EUR', symbol: '€' },
  JP: { code: 'JPY', symbol: '¥' },
  CN: { code: 'CNY', symbol: '¥' },
  KR: { code: 'KRW', symbol: '₩' },
  IN: { code: 'INR', symbol: '₹' },
  AU: { code: 'AUD', symbol: '$' },
  CA: { code: 'CAD', symbol: '$' },
  MY: { code: 'MYR', symbol: 'RM' },
  TH: { code: 'THB', symbol: '฿' },
  PH: { code: 'PHP', symbol: '₱' },
  ID: { code: 'IDR', symbol: 'Rp' },
  TW: { code: 'TWD', symbol: 'NT$' },
  HK: { code: 'HKD', symbol: 'HK$' },
};

export function detectCurrencyFromLocale(): CurrencyInfo {
  try {
    let locale = 'en-US';
    if (Platform.OS === 'ios') {
      locale =
        NativeModules.SettingsManager?.settings?.AppleLocale ??
        NativeModules.SettingsManager?.settings?.AppleLanguages?.[0] ??
        'en-US';
    } else if (Platform.OS === 'android') {
      locale = NativeModules.I18nManager?.localeIdentifier ?? 'en_US';
    }
    const countryCode = locale.split(/[-_]/).pop()?.toUpperCase() ?? 'US';
    return CURRENCY_MAP[countryCode] ?? { code: 'SGD', symbol: '$' };
  } catch {
    return { code: 'SGD', symbol: '$' };
  }
}

export function formatAmount(amount: number, symbol: string): string {
  const formatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}
