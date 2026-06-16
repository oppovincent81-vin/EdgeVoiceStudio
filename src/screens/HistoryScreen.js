import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useRouter } from 'expo-router';
import GradientHeader from '../components/GradientHeader';
import HistoryCard from '../components/HistoryCard';
import EmptyState from '../components/EmptyState';
import { useHistory } from '../hooks/useHistory';
import { Colors, Typography, Spacing, Radius } from '../theme';
import { SORT_OPTIONS } from '../constants';

const SORT_LABELS = {
  [SORT_OPTIONS.NEWEST]: 'Newest First',
  [SORT_OPTIONS.OLDEST]: 'Oldest First',
  [SORT_OPTIONS.NAME]: 'By Name',
};

const HistoryScreen = () => {
  const router = useRouter();
  const {
    filteredHistory,
    loading,
    refreshing,
    searchQuery,
    setSearchQuery,
    sortOrder,
    setSortOrder,
    refresh,
    renameItem,
    removeItem,
    toggleFav,
    isFavorite,
  } = useHistory();

  const [renameModal, setRenameModal] = useState(null);
  const [renameText, setRenameText] = useState('');
  const [sortMenuVisible, setSortMenuVisible] = useState(false);

  const handlePlay = useCallback(
    (item) => {
      router.push({
        pathname: '/player',
        params: { item: JSON.stringify(item) },
      });
    },
    [router]
  );

  const handleShare = useCallback(async (item) => {
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Not Available', 'Sharing is not supported on this device.');
        return;
      }
      await Sharing.shareAsync(item.uri, {
        mimeType: 'audio/mpeg',
        dialogTitle: 'Share Audio',
      });
    } catch (e) {
      Alert.alert('Share Failed', e.message);
    }
  }, []);

  const handleRename = useCallback((item) => {
    setRenameText(item.name || '');
    setRenameModal(item);
  }, []);

  const confirmRename = useCallback(async () => {
    if (!renameModal) return;
    await renameItem(renameModal.id, renameText.trim() || null);
    setRenameModal(null);
  }, [renameModal, renameText, renameItem]);

  const renderItem = useCallback(
    ({ item }) => (
      <HistoryCard
        item={item}
        isFavorite={isFavorite(item.id)}
        onPlay={handlePlay}
        onRename={handleRename}
        onShare={handleShare}
        onDelete={removeItem}
        onToggleFavorite={toggleFav}
      />
    ),
    [isFavorite, handlePlay, handleRename, handleShare, removeItem, toggleFav]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <View style={styles.root}>
      <GradientHeader
        title="Library"
        subtitle={`${filteredHistory.length} track${filteredHistory.length !== 1 ? 's' : ''}`}
        right={
          <TouchableOpacity onPress={() => setSortMenuVisible(true)}>
            <MaterialIcons name="sort" size={24} color={Colors.text} />
          </TouchableOpacity>
        }
      />

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <MaterialIcons name="search" size={20} color={Colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by text or voice…"
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="clear" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredHistory}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          filteredHistory.length === 0 && styles.listEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="history"
              title="No audio yet"
              subtitle="Generate speech on the Home tab and it'll appear here."
            />
          ) : null
        }
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />

      {/* Sort Menu */}
      <Modal
        visible={sortMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          onPress={() => setSortMenuVisible(false)}
          activeOpacity={1}
        >
          <View style={styles.menu}>
            <Text style={styles.menuTitle}>Sort By</Text>
            {Object.entries(SORT_LABELS).map(([key, label]) => (
              <TouchableOpacity
                key={key}
                style={[styles.menuItem, sortOrder === key && styles.menuItemSelected]}
                onPress={() => {
                  setSortOrder(key);
                  setSortMenuVisible(false);
                }}
              >
                <Text
                  style={[styles.menuItemText, sortOrder === key && styles.menuItemTextSelected]}
                >
                  {label}
                </Text>
                {sortOrder === key && (
                  <MaterialIcons name="check" size={18} color={Colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Rename Modal */}
      <Modal
        visible={!!renameModal}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameModal(null)}
      >
        <View style={styles.menuOverlay}>
          <View style={styles.renameSheet}>
            <Text style={styles.renameTitle}>Rename Audio</Text>
            <TextInput
              style={styles.renameInput}
              value={renameText}
              onChangeText={setRenameText}
              placeholder="Enter a name…"
              placeholderTextColor={Colors.textMuted}
              autoFocus
            />
            <View style={styles.renameActions}>
              <TouchableOpacity
                style={styles.renameCancelBtn}
                onPress={() => setRenameModal(null)}
              >
                <Text style={styles.renameCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.renameConfirmBtn} onPress={confirmRename}>
                <Text style={styles.renameConfirmText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    margin: Spacing.md,
    marginBottom: Spacing.sm,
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
  list: { paddingBottom: Spacing.xxl },
  listEmpty: { flex: 1 },
  menuOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menu: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    minWidth: 220,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  menuTitle: {
    ...Typography.titleMedium,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.sm,
  },
  menuItemSelected: { backgroundColor: Colors.surfaceVariant },
  menuItemText: { ...Typography.bodyMedium, color: Colors.text },
  menuItemTextSelected: { color: Colors.primary, fontWeight: '600' },
  renameSheet: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    width: '85%',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  renameTitle: { ...Typography.headlineMedium, color: Colors.text },
  renameInput: {
    ...Typography.bodyLarge,
    color: Colors.text,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.md,
  },
  renameActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'flex-end',
  },
  renameCancelBtn: { padding: Spacing.sm },
  renameCancelText: { ...Typography.labelLarge, color: Colors.textSecondary },
  renameConfirmBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  renameConfirmText: { ...Typography.labelLarge, color: '#FFF', fontWeight: '700' },
});

export default HistoryScreen;
