import { useState, useEffect, useCallback } from 'react';
import { useUserStore } from '../store/userStore';
import { getSubscriptionInfo, SubscriptionInfo } from '../lib/revenuecat';

export function useSubscription() {
  const profile = useUserStore((s) => s.profile);
  const [subscriptionInfo, setSubscriptionInfo] = useState<SubscriptionInfo>({
    isPro: false,
    expiresAt: null,
    willRenew: false,
  });
  const [loading, setLoading] = useState(true);

  const isPro = profile?.is_pro ?? subscriptionInfo.isPro;

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const info = await getSubscriptionInfo();
      setSubscriptionInfo(info);
    } catch {
      // Silently fail — default to free tier
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    isPro,
    subscriptionInfo,
    loading,
    refresh,
  };
}
