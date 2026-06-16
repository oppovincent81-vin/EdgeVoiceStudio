import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import GradientHeader from '../components/GradientHeader';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { formatDuration, truncateText } from '../utils';
import { getVoiceById as getVoice } from '../data/voices';
import { updateHistoryItem, deleteHistoryItem } from '../storage';
import { deleteFile } from '../utils';
import { RATE_OPTIONS } from '../constants';

const PlayerScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [item, setItem] = useState(null);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);
  const { status, loadAudio, unloadSound, play, pause, stop, seekTo, setRate } = useAudioPlayer();
  const loadedUri = useRef(null);

  useEffect(() => {
    if (params.item) {
      try {
        const parsed = JSON.parse(params.item);
        setItem(parsed);
      } catch {}
    }
  }, [params.item]);

  useEffect(() => {
    if (item?.uri && item.uri !== loadedUri.current) {
      loadedUri.current = item.uri;
      loadAudio(item.uri).catch((e) => {
        Alert.alert('Playback Error', e.message || 'Could not load audio file.');
      });
    }
    return () => {
      unloadSound();
    };
  }, [item]);

  const handlePlayPause = useCallback(() => {
    if (status.isPlaying) {
      pause();
    } else {
      play();
    }
  }, [status.isPlaying, play, pause]);

  const handleStop = useCallback(() => {
    stop();
  }, [stop]);

  const handleSeekStart = useCallback(() => {
    setIsSeeking(true);
  }, []);

  const handleSeekChange = useCallback((value) => {
    setSeekValue(value);
  }, []);

  const handleSeekEnd = useCallback(
    (value) => {
      setIsSeeking(false);
      seekTo(value);
    },
    [seekTo]
  );

  const handleShare = useCallback(async () => {
    if (!item?.uri) return;
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device.');
        return;
      }
      await Sharing.shareAsync(item.uri, {
        mimeType: 'audio/mpeg',
        dialogTitle: 'Share Audio',
        UTI: 'public.audio',
      });
    } catch (e) {
      Alert.alert('Share Failed', e.message);
    }
  }, [item]);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Audio', 'This will permanently delete this audio file.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (item) {
            await unloadSound();
            await deleteFile(item.uri);
            await deleteHistoryItem(item.id);
          }
          router.back();
        },
      },
    ]);
  }, [item, unloadSound, router]);

  const handleRateChange = useCallback(
    (newRate) => {
      setRate(newRate);
    },
    [setRate]
  );

  const voice = item ? getVoice(item.voice) : null;
  const position = isSeeking ? seekValue : status.position;
  const duration = status.duration || 0;
  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.root}>
      <GradientHeader
        title="Now Playing"
        left={
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
        }
        right={
          <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
            <MaterialIcons name="share" size={22} color={Colors.text} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Album Art */}
        <View style={styles.artContainer}>
          <LinearGradient
            colors={['#1A0A3E', '#0D0D2B', '#0A1628']}
            style={styles.albumArt}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.secondary]}
              style={styles.artInner}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialIcons name="graphic-eq" size={64} color="#FFF" />
            </LinearGradient>
          </LinearGradient>
        </View>

        {/* Track Info */}
        <View style={styles.trackInfo}>
          <Text style={styles.trackTitle} numberOfLines={2}>
            {item?.name || truncateText(item?.text || 'Audio', 50)}
          </Text>
          <View style={styles.voiceBadge}>
            <Text style={styles.voiceFlag}>{voice?.flag || '🎙️'}</Text>
            <Text style={styles.voiceName}>
              {voice?.name || item?.voice || 'Unknown Voice'}
            </Text>
            <Text style={styles.voiceLocale}>{voice?.locale}</Text>
          </View>
        </View>

        {/* Waveform / Seek */}
        <View style={styles.seekContainer}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={duration > 0 ? duration : 1}
            value={position}
            onSlidingStart={handleSeekStart}
            onValueChange={handleSeekChange}
            onSlidingComplete={handleSeekEnd}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor={Colors.cardBorder}
            thumbTintColor={Colors.primaryLight}
            disabled={!status.isLoaded}
          />
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatDuration(position)}</Text>
            {status.isBuffering && (
              <ActivityIndicator size="small" color={Colors.primary} />
            )}
            <Text style={styles.timeText}>{formatDuration(duration)}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={handleStop}
            disabled={!status.isLoaded}
          >
            <MaterialIcons
              name="stop"
              size={32}
              color={status.isLoaded ? Colors.textSecondary : Colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.seekBack}
            onPress={() => seekTo(Math.max(0, position - 10000))}
            disabled={!status.isLoaded}
          >
            <MaterialIcons
              name="replay-10"
              size={28}
              color={status.isLoaded ? Colors.text : Colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handlePlayPause}
            disabled={!status.isLoaded}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={
                status.isLoaded
                  ? [Colors.primary, Colors.secondary]
                  : [Colors.textMuted, Colors.textMuted]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playBtn}
            >
              {status.isBuffering ? (
                <ActivityIndicator size="large" color="#FFF" />
              ) : (
                <MaterialIcons
                  name={status.isPlaying ? 'pause' : 'play-arrow'}
                  size={40}
                  color="#FFF"
                />
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.seekFwd}
            onPress={() => seekTo(Math.min(duration, position + 10000))}
            disabled={!status.isLoaded}
          >
            <MaterialIcons
              name="forward-10"
              size={28}
              color={status.isLoaded ? Colors.text : Colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlBtn} onPress={handleDelete}>
            <MaterialIcons name="delete-outline" size={28} color={Colors.error} />
          </TouchableOpacity>
        </View>

        {/* Playback Speed */}
        <View style={styles.speedSection}>
          <Text style={styles.speedLabel}>PLAYBACK SPEED</Text>
          <View style={styles.speedRow}>
            {RATE_OPTIONS.map((opt) => {
              const isSelected = opt.value === status.rate;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.speedChip, isSelected && styles.speedChipSelected]}
                  onPress={() => handleRateChange(opt.value)}
                >
                  <Text style={[styles.speedText, isSelected && styles.speedTextSelected]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Text Preview */}
        {item?.text && (
          <View style={styles.textPreview}>
            <Text style={styles.textPreviewLabel}>TRANSCRIPT</Text>
            <Text style={styles.textPreviewContent}>{item.text}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, gap: Spacing.lg, alignItems: 'stretch' },
  backBtn: { padding: 4 },
  iconBtn: { padding: 4 },
  artContainer: {
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  albumArt: {
    width: 220,
    height: 220,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.lg,
  },
  artInner: {
    width: 140,
    height: 140,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackInfo: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  trackTitle: {
    ...Typography.headlineLarge,
    color: Colors.text,
    textAlign: 'center',
  },
  voiceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.round,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  voiceFlag: { fontSize: 16 },
  voiceName: { ...Typography.labelLarge, color: Colors.textSecondary },
  voiceLocale: { ...Typography.labelSmall, color: Colors.textMuted },
  seekContainer: { gap: Spacing.xs },
  slider: { width: '100%', height: 40 },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -8,
  },
  timeText: { ...Typography.labelSmall, color: Colors.textMuted },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  controlBtn: { padding: Spacing.sm },
  seekBack: { padding: Spacing.sm },
  seekFwd: { padding: Spacing.sm },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  speedSection: { gap: Spacing.sm },
  speedLabel: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
  },
  speedRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  speedChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.round,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  speedChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  speedText: { ...Typography.labelMedium, color: Colors.textSecondary },
  speedTextSelected: { color: '#FFF', fontWeight: '700' },
  textPreview: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  textPreviewLabel: {
    ...Typography.labelSmall,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  textPreviewContent: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
});

export default PlayerScreen;
