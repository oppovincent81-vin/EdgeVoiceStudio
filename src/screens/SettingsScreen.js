import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GradientHeader from '../components/GradientHeader';
import VoiceSelector from '../components/VoiceSelector';
import RateSelector from '../components/RateSelector';
import { useSettings } from '../hooks/useSettings';
import { clearHistory } from '../storage';
import { Colors, Typography, Spacing, Radius } from '../theme';

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

const Row = ({ icon, label, subtitle, right, onPress, danger }) => (
  <TouchableOpacity
    style={styles.row}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
    disabled={!onPress}
  >
    <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
      <MaterialIcons name={icon} size={20} color={danger ? Colors.error : Colors.primary} />
    </View>
    <View style={styles.rowContent}>
      <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
      {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
    </View>
    {right}
    {onPress && !right && (
      <MaterialIcons name="chevron-right" size={20} color={Colors.textMuted} />
    )}
  </TouchableOpacity>
);

const SettingsScreen = () => {
  const { settings, updateSetting, updateSettings } = useSettings();
  const [clearing, setClearing] = useState(false);

  const handleClearHistory = useCallback(() => {
    Alert.alert(
      'Clear All History',
      'This will permanently delete all generated audio files. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            setClearing(true);
            await clearHistory();
            setClearing(false);
            Alert.alert('Done', 'All history cleared.');
          },
        },
      ]
    );
  }, []);

  const handleAbout = useCallback(() => {
    Alert.alert(
      'EdgeVoice Studio',
      'Version 1.0.0\n\nPowered by Microsoft Edge TTS API\n\nGenerate natural-sounding speech from text using 60+ neural voices.',
      [{ text: 'OK' }]
    );
  }, []);

  return (
    <View style={styles.root}>
      <GradientHeader title="Settings" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Defaults */}
        <Section title="DEFAULTS">
          <View style={styles.subsection}>
            <VoiceSelector
              value={settings.defaultVoice}
              onChange={(v) => updateSetting('defaultVoice', v)}
              label="Default Voice"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.subsection}>
            <RateSelector
              value={settings.defaultRate}
              onChange={(v) => updateSetting('defaultRate', v)}
              label="Default Speed"
            />
          </View>
        </Section>

        {/* Appearance */}
        <Section title="APPEARANCE">
          <Row
            icon="dark-mode"
            label="Dark Mode"
            subtitle="Use dark theme throughout the app"
            right={
              <Switch
                value={settings.darkMode}
                onValueChange={(v) => updateSetting('darkMode', v)}
                trackColor={{ false: Colors.cardBorder, true: Colors.primary }}
                thumbColor="#FFF"
              />
            }
          />
        </Section>

        {/* Data */}
        <Section title="DATA">
          <Row
            icon="delete-sweep"
            label="Clear History"
            subtitle={clearing ? 'Clearing…' : 'Delete all generated audio files'}
            onPress={handleClearHistory}
            danger
          />
        </Section>

        {/* About */}
        <Section title="ABOUT">
          <Row
            icon="info-outline"
            label="About EdgeVoice Studio"
            subtitle="Version 1.0.0"
            onPress={handleAbout}
          />
          <View style={styles.divider} />
          <Row
            icon="language"
            label="API Endpoint"
            subtitle="edge-tts-api.onrender.com"
          />
        </Section>

        {/* Branding */}
        <View style={styles.brand}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.brandGradient}
          >
            <MaterialIcons name="record-voice-over" size={28} color="#FFF" />
          </LinearGradient>
          <Text style={styles.brandName}>EdgeVoice Studio</Text>
          <Text style={styles.brandSub}>Powered by Microsoft Edge Neural TTS</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  section: { gap: Spacing.xs },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    paddingHorizontal: Spacing.xs,
    marginBottom: 2,
  },
  sectionCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  subsection: { padding: Spacing.md },
  divider: { height: 1, backgroundColor: Colors.cardBorder },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: 'rgba(255,23,68,0.1)' },
  rowContent: { flex: 1 },
  rowLabel: { ...Typography.titleMedium, color: Colors.text },
  rowLabelDanger: { color: Colors.error },
  rowSubtitle: { ...Typography.bodySmall, color: Colors.textMuted, marginTop: 1 },
  brand: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
  },
  brandGradient: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { ...Typography.titleLarge, color: Colors.textSecondary },
  brandSub: { ...Typography.bodySmall, color: Colors.textMuted },
});

export default SettingsScreen;
