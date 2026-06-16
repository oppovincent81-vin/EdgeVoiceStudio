import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '../theme';
import { formatDate, formatDuration, formatFileSize, truncateText } from '../utils';
import { getVoiceById } from '../data/voices';

const HistoryCard = ({
  item,
  isFavorite,
  onPlay,
  onRename,
  onShare,
  onDelete,
  onToggleFavorite,
}) => {
  const voice = getVoiceById(item.voice);

  const confirmDelete = useCallback(() => {
    Alert.alert('Delete Audio', 'This will permanently delete the audio file.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
    ]);
  }, [item.id, onDelete]);

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.mainArea} onPress={() => onPlay(item)} activeOpacity={0.8}>
        <View style={styles.topRow}>
          <View style={styles.voiceBadge}>
            <Text style={styles.voiceFlag}>{voice?.flag || '🎙️'}</Text>
            <Text style={styles.voiceName}>{voice?.name || item.voice}</Text>
          </View>
          <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
        </View>

        <Text style={styles.text} numberOfLines={2}>
          {truncateText(item.name || item.text, 100)}
        </Text>

        <View style={styles.metaRow}>
          {item.duration > 0 && (
            <View style={styles.metaItem}>
              <MaterialIcons name="schedule" size={12} color={Colors.textMuted} />
              <Text style={styles.metaText}>{formatDuration(item.duration)}</Text>
            </View>
          )}
          {item.size > 0 && (
            <View style={styles.metaItem}>
              <MaterialIcons name="storage" size={12} color={Colors.textMuted} />
              <Text style={styles.metaText}>{formatFileSize(item.size)}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onPlay(item)}>
          <MaterialIcons name="play-circle-filled" size={28} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onToggleFavorite(item.id)}>
          <MaterialIcons
            name={isFavorite ? 'star' : 'star-border'}
            size={22}
            color={isFavorite ? Colors.warning : Colors.textMuted}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onShare(item)}>
          <MaterialIcons name="share" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onRename(item)}>
          <MaterialIcons name="edit" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={confirmDelete}>
          <MaterialIcons name="delete-outline" size={22} color={Colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  mainArea: {
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  voiceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceVariant,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.round,
  },
  voiceFlag: { fontSize: 12 },
  voiceName: { ...Typography.labelSmall, color: Colors.textSecondary },
  date: { ...Typography.labelSmall, color: Colors.textMuted },
  text: {
    ...Typography.bodyMedium,
    color: Colors.text,
    marginTop: Spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: { ...Typography.labelSmall, color: Colors.textMuted },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
  },
  actionBtn: {
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
});

export default React.memo(HistoryCard);
