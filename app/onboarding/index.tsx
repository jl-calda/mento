import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';

export default function OnboardingWelcomeScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const router = useRouter();

  const styles = getStyles(theme, accent);

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.container}>
        <ThemedView style={styles.center}>
          <ThemedText style={styles.appName}>Mento</ThemedText>
          <ThemedText color="textSecondary" style={styles.tagline}>
            your day, remembered
          </ThemedText>
        </ThemedView>

        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => router.push('/onboarding/theme')}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.continueButtonText}>Continue</ThemedText>
        </TouchableOpacity>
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
      justifyContent: 'space-between',
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    appName: {
      fontFamily: 'Georgia',
      fontSize: 48,
      fontStyle: 'italic',
      color: theme.text,
      textAlign: 'center',
    },
    tagline: {
      fontSize: 16,
      marginTop: 8,
      textAlign: 'center',
    },
    continueButton: {
      backgroundColor: accent.green,
      borderRadius: 8,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 24,
    },
    continueButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });
