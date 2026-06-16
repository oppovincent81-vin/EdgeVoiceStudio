import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Clipboard,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import GradientHeader from '../components/GradientHeader';
import VoiceSelector from '../components/VoiceSelector';
import RateSelector from '../components/RateSelector';
import PitchSelector from '../components/PitchSelector';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { MAX_CHAR_COUNT } from '../constants';
import { downloadAudio } from '../services/ttsService';
import { saveHistoryItem } from '../storage';
import { generateId } from '../utils';
import { useSettings } from '../hooks/useSettings';

const HomeScreen = () => {
  const router = useRouter();
  const { settings } = useSettings();

  const [text, setText] = useState('');
  const [voice, setVoice] = useState('en-US-JennyNeural');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('Generating…');

  useEffect(() => {
    if (settings.defaultVoice) setVoice(settings.defaultVoice);
    if (settings.defaultRate) setRate(settings.defaultRate);
    if (settings.defaultPitch) setPitch(settings.defaultPitch);
  }, [settings]);

  const handleGenerate = useCallback(async () => {
    if (!text.trim()) {
      Alert.alert('No Text', 'Please enter some text to convert to speech.');
      return;
    }
    if (text.length > MAX_CHAR_COUNT) {
      Alert.alert('Text Too Long', `Please keep your text under ${MAX_CHAR_COUNT} characters.`);
      return;
    }

    setLoading(true);
    setLoadingMsg('Connecting to TTS service…');

    try {
      setLoadingMsg('Generating audio…');
      const result = await downloadAudio({ text: text.trim(), voice, rate, pitch });

      setLoadingMsg('Saving file…');

      const historyItem = {
        id: generateId(),
        text: text.trim(),
        voice,
        rate,
        pitch,
        uri: result.uri,
        filename: result.filename,
        size: result.size,
        duration: 0,
        createdAt: new Date().toISOString(),
        name: null,
      };

      await saveHistoryItem(historyItem);

      setLoading(false);
      router.push({
        pathname: '/player',
        params: { item: JSON.stringify(historyItem) },
      });
    } catch (err) {
      setLoading(false);
      Alert.alert('Generation Failed', err.message || 'Something went wrong. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [text, voice, rate, pitch, router]);

  const handleCopy = useCallback(() => {
    if (!text) return;
    Clipboard.setString(text);
    Alert.alert('Copied', 'Text copied to clipboard.');
  }, [text]);

  const handleClear = useCallback(() => {
    if (!text) return;
    Alert.alert('Clear Text', 'Remove all text?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => setText('') },
    ]);
  }, [text]);

  const charCount = text.length;
  const isOverLimit = charCount > MAX_CHAR_COUNT;

  return (
    <View style={styles.root}>
      <GradientHeader
        title="EdgeVoice Studio"
        subtitle="Text to Speech"
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Text Input */}
          <View style={styles.section}>
            <View style={styles.textInputHeader}>
              <Text style={styles.sectionLabel}>TEXT</Text>
              <View style={styles.textActions}>
                <TouchableOpacity style={styles.iconBtn} onPress={handleCopy} disabled={!text}>
                  <MaterialIcons
                    name="content-copy"
                    size={18}
                    color={text ? Colors.textSecondary : Colors.textMuted}
                  />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={handleClear} disabled={!text}>
                  <MaterialIcons
                    name="clear"
                    size={18}
                    color={text ? Colors.textSecondary : Colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.textBox, isOverLimit && styles.textBoxError]}>
              <TextInput
                style={styles.textInput}
                multiline
                placeholder="Enter text to convert to speech…"
                placeholderTextColor={Colors.textMuted}
                value={text}
                onChangeText={setText}
                textAlignVertical="top"
                maxLength={MAX_CHAR_COUNT + 200}
                autoCapitalize="sentences"
              />
              <View style={styles.charCountRow}>
                <Text style={[styles.charCount, isOverLimit && styles.charCountError]}>
                  {charCount.toLocaleString()} / {MAX_CHAR_COUNT.toLocaleString()}
                </Text>
              </View>
            </View>
          </View>

          {/* Voice */}
          <View style={styles.section}>
            <VoiceSelector value={voice} onChange={setVoice} />
          </View>

          {/* Rate & Pitch */}
          <View style={styles.row}>
            <View style={styles.flex}>
              <RateSelector value={rate} onChange={setRate} />
            </View>
          </View>
          <View style={styles.section}>
            <PitchSelector value={pitch} onChange={setPitch} />
          </View>

          {/* Spacer for FAB */}
          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Generate FAB */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          onPress={handleGenerate}
          disabled={loading || !text.trim() || isOverLimit}
          activeOpacity={0.85}
          style={[styles.fabWrapper, (loading || !text.trim()) && styles.fabDisabled]}
        >
          <LinearGradient
            colors={
              loading || !text.trim() || isOverLimit
                ? [Colors.textMuted, Colors.textMuted]
                : [Colors.primary, Colors.secondary]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.fab}
          >
            {loading ? (
              <>
                <ActivityIndicator size="small" color="#FFF" />
                <Text style={styles.fabText}>{loadingMsg}</Text>
              </>
            ) : (
              <>
                <MaterialIcons name="record-voice-over" size={22} color="#FFF" />
                <Text style={styles.fabText}>Generate Speech</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, gap: Spacing.md },
  section: { gap: Spacing.xs },
  row: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  sectionLabel: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  textInputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  textActions: { flexDirection: 'row', gap: Spacing.xs },
  iconBtn: { padding: Spacing.xs },
  textBox: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  textBoxError: { borderColor: Colors.error },
  textInput: {
    ...Typography.bodyLarge,
    color: Colors.text,
    padding: Spacing.md,
    minHeight: 140,
    maxHeight: 280,
  },
  charCountRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    alignItems: 'flex-end',
  },
  charCount: { ...Typography.labelSmall, color: Colors.textMuted },
  charCountError: { color: Colors.error },
  fabContainer: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: Spacing.md,
    right: Spacing.md,
  },
  fabWrapper: { borderRadius: Radius.round, ...Shadows.lg },
  fabDisabled: { opacity: 0.5 },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.round,
    gap: Spacing.sm,
  },
  fabText: { ...Typography.titleLarge, color: '#FFFFFF', fontWeight: '700' },
});

export default HomeScreen;
