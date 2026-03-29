import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { useUserStore } from '../store/userStore';

export default function RootLayout(): React.JSX.Element {
  const router = useRouter();
  const segments = useSegments();
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const hasOnboarded = useUserStore((s) => s.hasOnboarded);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);
  const setProfile = useUserStore((s) => s.setProfile);

  const [isReady, setIsReady] = useState<boolean>(false);

  useEffect(() => {
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setIsAuthenticated(true);

          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            setProfile(profile);
          }
        } else {
          setIsAuthenticated(false);
          setProfile(null);
        }

        setIsReady(true);
      },
    );

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === 'onboarding';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!isAuthenticated) {
      if (!inAuthGroup) {
        router.replace('/(auth)');
      }
    } else if (!hasOnboarded) {
      if (!inOnboardingGroup) {
        router.replace('/onboarding');
      }
    } else {
      if (!inTabsGroup) {
        router.replace('/(tabs)/journal');
      }
    }
  }, [isAuthenticated, hasOnboarded, isReady, segments]);

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="share" />
      </Stack>
    </SafeAreaProvider>
  );
}
