// RevenueCat integration placeholder
// In production, install react-native-purchases and configure with keys

export interface SubscriptionInfo {
  isPro: boolean;
  expiresAt: string | null;
  willRenew: boolean;
}

export async function getSubscriptionInfo(): Promise<SubscriptionInfo> {
  // TODO: Integrate with RevenueCat SDK
  // Purchases.configure({ apiKey: Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY })
  // const customerInfo = await Purchases.getCustomerInfo();
  // const isPro = customerInfo.entitlements.active['pro'] !== undefined;
  return {
    isPro: false,
    expiresAt: null,
    willRenew: false,
  };
}

export async function purchaseMonthly(): Promise<boolean> {
  // TODO: Purchases.purchasePackage(monthlyPackage)
  return false;
}

export async function purchaseYearly(): Promise<boolean> {
  // TODO: Purchases.purchasePackage(yearlyPackage)
  return false;
}

export async function restorePurchases(): Promise<boolean> {
  // TODO: Purchases.restorePurchases()
  return false;
}
