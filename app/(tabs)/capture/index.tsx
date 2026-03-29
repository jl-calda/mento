import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Pressable,
  Alert,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import { useCaptures } from '../../../hooks/useCaptures';
import { useTheme } from '../../../hooks/useTheme';
import { ThemedText } from '../../../components/shared/ThemedText';
import { themes } from '../../../constants/colors';
import { useRouter } from 'expo-router';

type CaptureMode = 'photo' | 'voice';

interface ToastData {
  merchant: string;
  amount: string;
  category: string;
  captureId?: string;
}

export default function CaptureScreen(): React.JSX.Element {
  const { theme, accent } = useTheme();
  const { processCapture, isProcessing } = useCaptures();
  const router = useRouter();

  const [mode, setMode] = useState<CaptureMode>('photo');
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [audioPermission, setAudioPermission] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastData | null>(null);

  const cameraRef = useRef<CameraView>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const requestPermissions = async (): Promise<void> => {
      if (!cameraPermission?.granted) {
        await requestCameraPermission();
      }
      const { granted } = await Audio.requestPermissionsAsync();
      setAudioPermission(granted);
    };
    requestPermissions();
  }, []);

  const showToast = useCallback(
    (data: ToastData): void => {
      setToast(data);
      Animated.sequence([
        Animated.timing(toastOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(2500),
        Animated.timing(toastOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => setToast(null));
    },
    [toastOpacity],
  );

  const handlePhotoCapture = useCallback(async (): Promise<void> => {
    if (!cameraRef.current || isProcessing) return;

    const photo = await cameraRef.current.takePictureAsync();
    if (!photo) return;

    const result = await processCapture(photo.uri, 'photo');

    showToast({
      merchant: 'Processing...',
      amount: '',
      category: '',
    });
  }, [isProcessing, processCapture, showToast]);

  const handleVoiceStart = useCallback(async (): Promise<void> => {
    if (!audioPermission) {
      Alert.alert('Permission required', 'Microphone access is needed to record voice memos.');
      return;
    }

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      recordingRef.current = recording;
      setIsRecording(true);
    } catch {
      Alert.alert('Error', 'Failed to start recording.');
    }
  }, [audioPermission]);

  const handleVoiceStop = useCallback(async (): Promise<void> => {
    if (!recordingRef.current) return;

    try {
      setIsRecording(false);
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;

      if (uri) {
        await processCapture(uri, 'voice');
        showToast({
          merchant: 'Processing...',
          amount: '',
          category: '',
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to process recording.');
    }
  }, [processCapture, showToast]);

  const handleToastTap = useCallback((): void => {
    setToast(null);
    // Navigate to correction/edit form
  }, []);

  const handleManualAdd = useCallback((): void => {
    // Navigate to manual add form
  }, []);

  if (!cameraPermission?.granted) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ThemedText variant="body" color="textSecondary">
          Camera permission is required to use capture.
        </ThemedText>
        <TouchableOpacity
          onPress={requestCameraPermission}
          style={[styles.permissionButton, { borderColor: accent.green }]}
        >
          <ThemedText variant="body" style={{ color: accent.green }}>
            Grant Permission
          </ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Camera viewfinder */}
      {mode === 'photo' ? (
        <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      ) : (
        <View style={[styles.voiceArea, { backgroundColor: theme.surface }]}>
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={[styles.recordingDot, { backgroundColor: accent.burgundy }]} />
              <ThemedText variant="body" color="textSecondary">
                Recording...
              </ThemedText>
            </View>
          )}
          {!isRecording && (
            <ThemedText variant="body" color="textMuted">
              Hold to record
            </ThemedText>
          )}
        </View>
      )}

      {/* Toast overlay */}
      {toast && (
        <Animated.View
          style={[
            styles.toast,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: toastOpacity,
            },
          ]}
        >
          <TouchableOpacity onPress={handleToastTap} style={styles.toastContent}>
            <ThemedText variant="body">
              {[toast.merchant, toast.amount, toast.category].filter(Boolean).join(' \u00B7 ')}
            </ThemedText>
            <ThemedText variant="body" color="textMuted" style={styles.toastHint}>
              Tap to correct
            </ThemedText>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Bottom controls */}
      <View style={[styles.controls, { backgroundColor: theme.background }]}>
        {/* Mode tabs */}
        <View style={styles.modeTabs}>
          <TouchableOpacity
            onPress={() => setMode('photo')}
            style={[
              styles.modeTab,
              mode === 'photo' && { borderBottomColor: accent.green, borderBottomWidth: 2 },
            ]}
          >
            <ThemedText
              variant="body"
              style={{
                color: mode === 'photo' ? accent.green : theme.textMuted,
                fontSize: 13,
              }}
            >
              Photo
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('voice')}
            style={[
              styles.modeTab,
              mode === 'voice' && { borderBottomColor: accent.green, borderBottomWidth: 2 },
            ]}
          >
            <ThemedText
              variant="body"
              style={{
                color: mode === 'voice' ? accent.green : theme.textMuted,
                fontSize: 13,
              }}
            >
              Voice
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Capture button */}
        {mode === 'photo' ? (
          <TouchableOpacity
            onPress={handlePhotoCapture}
            disabled={isProcessing}
            style={[styles.captureButton, { borderColor: accent.green }]}
          >
            <View
              style={[
                styles.captureButtonInner,
                { backgroundColor: accent.green, opacity: isProcessing ? 0.5 : 1 },
              ]}
            />
          </TouchableOpacity>
        ) : (
          <Pressable
            onPressIn={handleVoiceStart}
            onPressOut={handleVoiceStop}
            style={[
              styles.captureButton,
              { borderColor: accent.burgundy },
              isRecording && { borderColor: accent.burgundy, borderWidth: 3 },
            ]}
          >
            <View
              style={[
                styles.captureButtonInner,
                {
                  backgroundColor: accent.burgundy,
                  borderRadius: isRecording ? 8 : 30,
                },
              ]}
            />
          </Pressable>
        )}

        {/* Manual add link */}
        <TouchableOpacity onPress={handleManualAdd} style={styles.manualAdd}>
          <ThemedText variant="body" color="textSecondary" style={styles.manualAddText}>
            + add manually
          </ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  voiceArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  toast: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  toastContent: {
    alignItems: 'center',
  },
  toastHint: {
    fontSize: 11,
    marginTop: 4,
  },
  controls: {
    paddingBottom: 24,
    paddingTop: 12,
    alignItems: 'center',
  },
  modeTabs: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 20,
  },
  modeTab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  captureButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  manualAdd: {
    marginTop: 16,
    paddingVertical: 8,
  },
  manualAddText: {
    fontSize: 13,
  },
  permissionButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderRadius: 8,
  },
});
