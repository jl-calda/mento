import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';
import { supabase } from '../../lib/supabase';
import { useUserStore } from '../../store/userStore';

function friendlyError(message: string): string {
  if (message.includes('already registered')) {
    return 'An account with this email already exists.';
  }
  if (message.includes('password')) {
    return 'Password must be at least 6 characters.';
  }
  if (message.includes('valid email')) {
    return 'Please enter a valid email address.';
  }
  if (message.includes('Too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return 'Something went wrong. Please try again.';
}

export default function SignupScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const router = useRouter();
  const setProfile = useUserStore((s) => s.setProfile);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignUp = async (): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(friendlyError(authError.message));
        return;
      }
      if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            display_name: displayName.trim() || null,
            theme: 'white',
            currency_code: 'USD',
            currency_symbol: '$',
            journal_style: 'diary',
            is_pro: false,
          })
          .select()
          .single();
        if (profileError) {
          setError('Account created but profile setup failed. Please sign in.');
          return;
        }
        if (profile) {
          setProfile(profile);
        }
        setIsAuthenticated(true);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const styles = getStyles(theme, accent);

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.container}>
        <ThemedText style={styles.appName}>Mento</ThemedText>

        {error && (
          <View style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Display name"
          placeholderTextColor={theme.textMuted}
          value={displayName}
          onChangeText={setDisplayName}
          autoCapitalize="words"
          autoComplete="name"
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={theme.textMuted}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={theme.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
        />

        <TouchableOpacity
          style={styles.createButton}
          onPress={handleSignUp}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <ThemedText style={styles.createButtonText}>Create account</ThemedText>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/(auth)/login')}
          style={styles.linkContainer}
        >
          <ThemedText color="textSecondary" style={styles.linkText}>
            Already have an account?{' '}
          </ThemedText>
          <ThemedText style={styles.linkAccent}>Sign in</ThemedText>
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
      justifyContent: 'center',
    },
    appName: {
      fontFamily: 'Georgia',
      fontSize: 36,
      fontStyle: 'italic',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 40,
    },
    errorContainer: {
      backgroundColor: accent.burgundyLight,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
    },
    errorText: {
      color: accent.burgundy,
      fontSize: 14,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.text,
      backgroundColor: theme.surface,
      marginBottom: 12,
    },
    createButton: {
      backgroundColor: accent.green,
      borderRadius: 8,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 4,
    },
    createButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    linkContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 24,
    },
    linkText: {
      fontSize: 14,
    },
    linkAccent: {
      fontSize: 14,
      color: accent.green,
      fontWeight: '500',
    },
  });
