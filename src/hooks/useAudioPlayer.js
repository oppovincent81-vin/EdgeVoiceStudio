import { useState, useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';

export const useAudioPlayer = () => {
  const soundRef = useRef(null);
  const [status, setStatus] = useState({
    isLoaded: false,
    isPlaying: false,
    isPaused: false,
    position: 0,
    duration: 0,
    isBuffering: false,
    rate: 1.0,
  });

  useEffect(() => {
    setupAudio();
    return () => {
      unloadSound();
    };
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (e) {
      console.warn('Audio setup error:', e);
    }
  };

  const onPlaybackStatusUpdate = useCallback((s) => {
    if (!s.isLoaded) {
      setStatus((prev) => ({ ...prev, isLoaded: false, isPlaying: false }));
      return;
    }
    setStatus({
      isLoaded: true,
      isPlaying: s.isPlaying,
      isPaused: !s.isPlaying && s.positionMillis > 0,
      position: s.positionMillis || 0,
      duration: s.durationMillis || 0,
      isBuffering: s.isBuffering || false,
      rate: s.rate || 1.0,
      didJustFinish: s.didJustFinish || false,
    });
  }, []);

  const loadAudio = useCallback(async (uri) => {
    try {
      await unloadSound();
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: false, progressUpdateIntervalMillis: 500 },
        onPlaybackStatusUpdate
      );
      soundRef.current = sound;
    } catch (e) {
      console.error('loadAudio error:', e);
      throw new Error('Failed to load audio file');
    }
  }, [onPlaybackStatusUpdate]);

  const unloadSound = useCallback(async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.unloadAsync();
      } catch {}
      soundRef.current = null;
      setStatus({
        isLoaded: false,
        isPlaying: false,
        isPaused: false,
        position: 0,
        duration: 0,
        isBuffering: false,
        rate: 1.0,
      });
    }
  }, []);

  const play = useCallback(async () => {
    if (!soundRef.current) return;
    try {
      if (status.didJustFinish || status.position >= status.duration - 100) {
        await soundRef.current.setPositionAsync(0);
      }
      await soundRef.current.playAsync();
    } catch (e) {
      console.error('play error:', e);
    }
  }, [status]);

  const pause = useCallback(async () => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.pauseAsync();
    } catch (e) {
      console.error('pause error:', e);
    }
  }, []);

  const stop = useCallback(async () => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.stopAsync();
      await soundRef.current.setPositionAsync(0);
    } catch (e) {
      console.error('stop error:', e);
    }
  }, []);

  const seekTo = useCallback(async (ms) => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.setPositionAsync(ms);
    } catch (e) {
      console.error('seekTo error:', e);
    }
  }, []);

  const setRate = useCallback(async (rate) => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.setRateAsync(rate, true);
    } catch (e) {
      console.error('setRate error:', e);
    }
  }, []);

  return {
    status,
    loadAudio,
    unloadSound,
    play,
    pause,
    stop,
    seekTo,
    setRate,
  };
};
