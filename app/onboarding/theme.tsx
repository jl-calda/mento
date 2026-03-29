import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';
import { supabase } from '../../lib/supabase';
import { useThemeStore } from '../../store/themeStore';
import { useUserStore } from '../../store/userStore';
import type { ThemeName } from '../../types';

export default function OnboardingThemeScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const router = useRouter();
  const setTheme = useThemeStore((s) => s.setTheme);
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);

  const [selected, setSelected] = useState<ThemeName>('white');

  const handleContinue = async (): Promise<void> => {
    setTheme(selected);
    if (profile) {
      updateProfile({ theme: selected });
      await supabase
        .from('profiles')
        .update({ theme: selected })
        .eq('id', profile.id);
    }
    router.push('/onboarding/goal');
  };

  const styles = getStyles(theme, accent);

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.container}>
        <ThemedText style={styles.heading}>Choose your look</ThemedText>

        <View style={styles.optionsRow}>
          <TouchableOpacity
            style={[
              styles.themeCard,
              { backgroundColor: themes.cream.background },
              selected === 'cream' && styles.themeCardSelected,
            ]}
            onPress={() => setSelected('cream')}
            activeOpacity={0.8}
          >
            <View style={styles.previewArea}>
              <View
                style={[
                  styles.previewLine,
                  { backgroundColor: themes.cream.text },
                ]}
              />
              <View
                style={[
                  styles.previewLineShort,
                  { backgroundColor: themes.cream.textSecondary },
                ]}
              />
              <View
                style={[
                  styles.previewBlock,
                  { backgroundColor: themes.cream.surface },
                ]}
              />
            </View>
            <ThemedText
              style={[
                styles.themeLabel,
                selected === 'cream' && styles.themeLabelSelected,
              ]}
            >
              Warm cream
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.themeCard,
              { backgroundColor: themes.white.background },
              selected === 'white' && styles.themeCardSelected,
            ]}
            onPress={() => setSelected('white')}
            activeOpacity={0.8}
          >
            <View style={styles.previewArea}>
              <View
                style={[
                  styles.previewLine,
                  { backgroundColor: themes.white.text },
                ]}
              />
              <View
                style={[
                  styles.previewLineShort,
                  { backgroundColor: themes.white.textSecondary },
                ]}
              />
              <View
                style={[
                  styles.previewBlock,
                  { backgroundColor: themes.white.surface },
                ]}
              />
            </View>
            <ThemedText
              style={[
                styles.themeLabel,
                selected === 'white' && styles.themeLabelSelected,
              ]}
            >
              Clean white
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.continueButtonText}>Continue</ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const getStyles = (
  theme: typeof themes.white,
  accent: typeof themes.accent,
) =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    container: {
      flex: 1,
      paddingHorizontal: 16,
    },
    heading: {
      fontFamily: 'Georgia',
      fontSize: 26,
      fontStyle: 'italic',
      color: theme.text,
      marginTop: 40,
      marginBottom: 32,
      textAlign: 'center',
    },
    optionsRow: {
      flexDirection: 'row',
      gap: 12,
    },
    themeCard: {
      flex: 1,
      borderWidth: 2,
      borderColor: theme.border,
      borderRadius: 8,
      padding: 16,
    },
    themeCardSelected: {
      borderColor: accent.green,
    },
    previewArea: {
      marginBottom: 12,
      gap: 8,
    },
    previewLine: {
      height: 6,
      width: '70%',
      borderRadius: 3,
    },
    previewLineShort: {
      height: 4,
      width: '50%',
      borderRadius: 2,
    },
    previewBlock: {
      height: 40,
      borderRadius: 6,
      marginTop: 4,
    },
    themeLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    themeLabelSelected: {
      color: accent.green,
    },
    footer: {
      flex: 1,
      justifyContent: 'flex-end',
      marginBottom: 24,
    },
    continueButton: {
      backgroundColor: accent.green,
      borderRadius: 8,
      paddingVertical: 14,
      alignItems: 'center',
    },
    continueButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });
