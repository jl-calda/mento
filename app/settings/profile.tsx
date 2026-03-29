import React, { useState } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  TextInput,
  View,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useUserStore } from '../../store/userStore';
import { supabase } from '../../lib/supabase';
import { ThemedView } from '../../components/shared/ThemedView';
import { ThemedText } from '../../components/shared/ThemedText';
import { themes } from '../../constants/colors';

export default function ProfileScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const router = useRouter();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [saving, setSaving] = useState(false);

  const styles = getStyles(theme, accent);

  const initial = (displayName || 'U').charAt(0).toUpperCase();

  const handleSave = async () => {
    if (!profile?.id) return;

    const trimmed = displayName.trim();
    if (trimmed.length === 0) {
      Alert.alert('Name required', 'Please enter a display name.');
      return;
    }

    try {
      setSaving(true);
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: trimmed, updated_at: new Date().toISOString() })
        .eq('id', profile.id);

      if (error) {
        Alert.alert('Error', 'Could not update your profile. Please try again.');
        return;
      }

      updateProfile({ display_name: trimmed });
      Alert.alert('Saved', 'Your profile has been updated.');
      router.back();
    } catch {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <ThemedText variant="body" color="textSecondary" style={styles.backButton}>
              {'< Back'}
            </ThemedText>
          </TouchableOpacity>

          <ThemedText variant="journalTitle" style={styles.screenTitle}>
            Edit Profile
          </ThemedText>

          {/* Avatar Placeholder */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <ThemedText style={styles.avatarText}>{initial}</ThemedText>
            </View>
            <ThemedText variant="bodySmall" color="textSecondary" style={styles.avatarHint}>
              Avatar coming soon
            </ThemedText>
          </View>

          <View style={styles.separator} />

          {/* Display Name */}
          <View style={styles.section}>
            <ThemedText variant="sectionHead" color="textSecondary" style={styles.sectionLabel}>
              Display Name
            </ThemedText>
            <TextInput
              style={styles.textInput}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your name"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="words"
              maxLength={50}
            />
          </View>

          <View style={styles.separator} />

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            activeOpacity={0.7}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <ThemedText style={styles.saveButtonText}>Save</ThemedText>
            )}
          </TouchableOpacity>
        </ScrollView>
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
    scrollContent: {
      paddingHorizontal: 16,
      paddingBottom: 48,
    },
    backButton: {
      marginTop: 12,
      marginBottom: 4,
    },
    screenTitle: {
      color: theme.text,
      marginTop: 8,
      marginBottom: 24,
    },
    avatarContainer: {
      alignItems: 'center',
      paddingVertical: 24,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontSize: 32,
      fontWeight: '600',
      color: theme.text,
    },
    avatarHint: {
      marginTop: 10,
    },
    separator: {
      height: 1,
      backgroundColor: theme.borderLight,
      marginVertical: 4,
    },
    section: {
      paddingVertical: 12,
    },
    sectionLabel: {
      marginBottom: 10,
    },
    textInput: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.text,
      backgroundColor: theme.surface,
    },
    saveButton: {
      marginTop: 24,
      backgroundColor: accent.green,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
    },
    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });
