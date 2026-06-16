import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../constants';

// ── History ──────────────────────────────────────────────────────────────────

export const getHistory = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveHistoryItem = async (item) => {
  try {
    const history = await getHistory();
    const updated = [item, ...history];
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('saveHistoryItem error', e);
    return null;
  }
};

export const updateHistoryItem = async (id, updates) => {
  try {
    const history = await getHistory();
    const updated = history.map((item) => (item.id === id ? { ...item, ...updates } : item));
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('updateHistoryItem error', e);
    return null;
  }
};

export const deleteHistoryItem = async (id) => {
  try {
    const history = await getHistory();
    const updated = history.filter((item) => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('deleteHistoryItem error', e);
    return null;
  }
};

export const clearHistory = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.HISTORY);
    return true;
  } catch {
    return false;
  }
};

// ── Favorites ────────────────────────────────────────────────────────────────

export const getFavorites = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const toggleFavorite = async (id) => {
  try {
    const favs = await getFavorites();
    const isFav = favs.includes(id);
    const updated = isFav ? favs.filter((f) => f !== id) : [...favs, id];
    await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
    return !isFav;
  } catch {
    return false;
  }
};

// ── Settings ─────────────────────────────────────────────────────────────────

export const getSettings = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
};
