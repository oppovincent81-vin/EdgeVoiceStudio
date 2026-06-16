import { useState, useEffect, useCallback } from 'react';
import {
  getHistory,
  saveHistoryItem,
  updateHistoryItem,
  deleteHistoryItem,
  clearHistory,
  getFavorites,
  toggleFavorite,
} from '../storage';
import { deleteFile } from '../utils';
import { SORT_OPTIONS } from '../constants';

export const useHistory = () => {
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState(SORT_OPTIONS.NEWEST);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    const [h, f] = await Promise.all([getHistory(), getFavorites()]);
    setHistory(h);
    setFavorites(f);
    setLoading(false);
  };

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  }, []);

  const addItem = useCallback(async (item) => {
    const updated = await saveHistoryItem(item);
    if (updated) setHistory(updated);
    return updated;
  }, []);

  const renameItem = useCallback(async (id, name) => {
    const updated = await updateHistoryItem(id, { name });
    if (updated) setHistory(updated);
  }, []);

  const removeItem = useCallback(async (id) => {
    const item = history.find((h) => h.id === id);
    if (item?.uri) await deleteFile(item.uri);
    const updated = await deleteHistoryItem(id);
    if (updated) setHistory(updated);
  }, [history]);

  const clearAll = useCallback(async () => {
    // Delete all audio files
    for (const item of history) {
      if (item.uri) await deleteFile(item.uri);
    }
    await clearHistory();
    setHistory([]);
  }, [history]);

  const toggleFav = useCallback(async (id) => {
    const isFav = await toggleFavorite(id);
    const favs = await getFavorites();
    setFavorites(favs);
    return isFav;
  }, []);

  const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);

  const filteredHistory = history
    .filter((item) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.text?.toLowerCase().includes(q) ||
        item.voice?.toLowerCase().includes(q) ||
        item.name?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortOrder === SORT_OPTIONS.NEWEST)
        return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortOrder === SORT_OPTIONS.OLDEST)
        return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortOrder === SORT_OPTIONS.NAME)
        return (a.name || a.text || '').localeCompare(b.name || b.text || '');
      return 0;
    });

  return {
    history,
    filteredHistory,
    favorites,
    loading,
    refreshing,
    searchQuery,
    setSearchQuery,
    sortOrder,
    setSortOrder,
    refresh,
    addItem,
    renameItem,
    removeItem,
    clearAll,
    toggleFav,
    isFavorite,
  };
};
