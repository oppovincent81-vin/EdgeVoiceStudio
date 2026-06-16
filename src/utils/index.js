import * as FileSystem from 'expo-file-system';
import { AUDIO_DIR } from '../constants';

export const formatDuration = (ms) => {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export const formatDate = (isoString) => {
  const date = new Date(isoString);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours === 0) {
      const mins = Math.floor(diff / (1000 * 60));
      return mins <= 1 ? 'Just now' : `${mins}m ago`;
    }
    return `${hours}h ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
};

export const truncateText = (text, maxLength = 80) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '…';
};

export const generateId = () => {
  return `evs_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const getAudioDir = () => {
  return FileSystem.documentDirectory + AUDIO_DIR;
};

export const ensureAudioDir = async () => {
  const dir = getAudioDir();
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  return dir;
};

export const getFilePath = (filename) => {
  return getAudioDir() + filename;
};

export const getFileInfo = async (uri) => {
  try {
    const info = await FileSystem.getInfoAsync(uri, { size: true });
    return info;
  } catch {
    return null;
  }
};

export const deleteFile = async (uri) => {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) {
      await FileSystem.deleteAsync(uri);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

export const sanitizeFilename = (text) => {
  return text
    .substring(0, 30)
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .toLowerCase();
};

export const buildTTSFilename = (text, voice) => {
  const slug = sanitizeFilename(text);
  const ts = Date.now();
  return `${slug}_${voice}_${ts}.mp3`;
};

export const rateToApiFormat = (rate) => {
  // Edge TTS uses +/-% format
  const pct = Math.round((rate - 1) * 100);
  if (pct === 0) return '+0%';
  return pct > 0 ? `+${pct}%` : `${pct}%`;
};

export const pitchToApiFormat = (pitch) => {
  const hz = Math.round((pitch - 1) * 50);
  if (hz === 0) return '+0Hz';
  return hz > 0 ? `+${hz}Hz` : `${hz}Hz`;
};
