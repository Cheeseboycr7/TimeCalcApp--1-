import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, radius, spacing } from '../utils/theme';
import { formatDate } from '../utils/timeUtils';
import {
  getCalculationHistory, deleteCalculation, clearAllCalculations,
} from '../database/db';

const OP_COLORS = {
  add:      colors.green,
  subtract: colors.red,
  multiply: colors.amber,
  divide:   colors.cyan,
  conversion: colors.accent,
};
const OP_LABELS = {
  add: '+', subtract: '−', multiply: '×', divide: '÷', conversion: '⇄',
};

const HistoryItem = ({ item, onDelete }) => {
  const color = OP_COLORS[item.operation] || OP_COLORS['conversion'];
  const opLabel = OP_LABELS[item.operation] || '⇄';

  return (
    <View style={[styles.item, { borderLeftColor: color }]}>
      <View style={styles.itemHeader}>
        <View style={[styles.opBadge, { backgroundColor: color + '33' }]}>
          <Text style={[styles.opBadgeText, { color }]}>{opLabel}</Text>
        </View>
        <Text style={styles.itemDate}>{formatDate(item.created_at)}</Text>
        <TouchableOpacity
          onPress={() => Alert.alert(
            'Delete?', 'Remove this entry?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
            ]
          )}
        >
          <Text style={styles.deleteBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      {item.label && (
        <Text style={styles.itemLabel}>{item.label}</Text>
      )}

      <Text style={[styles.itemResult, { color }]}>{item.result}</Text>

      <View style={styles.itemMeta}>
        <Text style={styles.metaText}>Type: {item.type}</Text>
        <Text style={styles.metaText}>Input: {item.input1}{item.input2 ? ` · ${item.input2}` : ''}</Text>
      </View>
    </View>
  );
};

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ total: 0 });

  const load = async () => {
    try {
      const rows = await getCalculationHistory(100);
      setHistory(rows);
      setStats({ total: rows.length });
    } catch (e) {
      console.error(e);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = async (id) => {
    await deleteCalculation(id);
    await load();
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All?',
      'This will permanently delete all history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All', style: 'destructive',
          onPress: async () => {
            await clearAllCalculations();
            setHistory([]);
            setStats({ total: 0 });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>HISTORY</Text>
          <Text style={styles.subtitle}>{stats.total} calculations stored</Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>CLEAR ALL</Text>
          </TouchableOpacity>
        )}
      </View>

      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>⏱</Text>
          <Text style={styles.emptyText}>No calculations yet.</Text>
          <Text style={styles.emptySubtext}>Results you save will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={i => String(i.id)}
          renderItem={({ item }) => (
            <HistoryItem item={item} onDelete={handleDelete} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 6,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  clearBtn: {
    borderWidth: 1,
    borderColor: colors.red,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  clearBtnText: {
    color: colors.red,
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },

  list: { padding: spacing.md, gap: spacing.sm },

  item: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  opBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opBadgeText: { fontSize: 14, fontWeight: '900', fontFamily: 'monospace' },
  itemDate: { flex: 1, color: colors.textMuted, fontSize: 11, fontFamily: 'monospace' },
  deleteBtn: { color: colors.textMuted, fontSize: 14, padding: 4 },

  itemLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: spacing.xs,
  },
  itemResult: {
    fontSize: 22,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: spacing.xs,
  },
  itemMeta: { flexDirection: 'row', gap: spacing.md },
  metaText: { color: colors.textMuted, fontSize: 10, fontFamily: 'monospace' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  emptyIcon: { fontSize: 48 },
  emptyText: { color: colors.textSecondary, fontSize: 16, fontFamily: 'monospace' },
  emptySubtext: { color: colors.textMuted, fontSize: 12, fontFamily: 'monospace' },
});
