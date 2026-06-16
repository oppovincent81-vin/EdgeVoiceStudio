import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { VOICES } from '../data/voices';
import { Colors, Typography, Spacing, Radius } from '../theme';
import { getVoiceById } from '../data/voices';

const VoiceSelector = ({ value, onChange, label = 'Voice' }) => {
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState('');

  const selectedVoice = useMemo(() => getVoiceById(value), [value]);

  const filtered = useMemo(() => {
    if (!search) return VOICES;
    const q = search.toLowerCase();
    return VOICES.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.locale.toLowerCase().includes(q) ||
        v.gender.toLowerCase().includes(q)
    );
  }, [search]);

  const selectVoice = useCallback(
    (voice) => {
      onChange(voice.id);
      setVisible(false);
      setSearch('');
    },
    [onChange]
  );

  const renderItem = useCallback(
    ({ item }) => {
      const isSelected = item.id === value;
      return (
        <TouchableOpacity
          style={[styles.voiceItem, isSelected && styles.voiceItemSelected]}
          onPress={() => selectVoice(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.voiceFlag}>{item.flag}</Text>
          <View style={styles.voiceInfo}>
            <Text style={[styles.voiceName, isSelected && styles.voiceNameSelected]}>
              {item.name}
            </Text>
            <Text style={styles.voiceMeta}>
              {item.locale} · {item.gender}
            </Text>
          </View>
          {isSelected && (
            <MaterialIcons name="check-circle" size={20} color={Colors.primary} />
          )}
        </TouchableOpacity>
      );
    },
    [value, selectVoice]
  );

  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.selector}
        onPress={() => setVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.selectorFlag}>{selectedVoice?.flag || '🎙️'}</Text>
        <View style={styles.selectorInfo}>
          <Text style={styles.selectorName}>{selectedVoice?.name || 'Select Voice'}</Text>
          <Text style={styles.selectorMeta}>
            {selectedVoice ? `${selectedVoice.locale} · ${selectedVoice.gender}` : 'Tap to choose'}
          </Text>
        </View>
        <MaterialIcons name="expand-more" size={24} color={Colors.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <LinearGradient
              colors={['#1A0A3E', '#0D0D2B']}
              style={styles.sheetHeader}
            >
              <Text style={styles.sheetTitle}>Select Voice</Text>
              <TouchableOpacity onPress={() => setVisible(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </LinearGradient>

            <View style={styles.searchContainer}>
              <MaterialIcons name="search" size={20} color={Colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search voices…"
                placeholderTextColor={Colors.textMuted}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <MaterialIcons name="clear" size={18} color={Colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              data={filtered}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              initialNumToRender={20}
              maxToRenderPerBatch={20}
              windowSize={10}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  label: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  selectorFlag: { fontSize: 24 },
  selectorInfo: { flex: 1 },
  selectorName: { ...Typography.titleMedium, color: Colors.text },
  selectorMeta: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    paddingTop: Spacing.lg,
  },
  sheetTitle: { ...Typography.headlineMedium, color: Colors.text },
  closeBtn: { padding: 4 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    margin: Spacing.md,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.text,
    paddingVertical: Spacing.sm,
  },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  voiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.xs,
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  voiceItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#1A0A3E',
  },
  voiceFlag: { fontSize: 22 },
  voiceInfo: { flex: 1 },
  voiceName: { ...Typography.titleMedium, color: Colors.text },
  voiceNameSelected: { color: Colors.primaryLight },
  voiceMeta: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 1 },
});

export default React.memo(VoiceSelector);
