import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Clipboard, Alert } from 'react-native';
import { colors, radius, spacing } from '../utils/theme';
import { humanDuration, parseTimeToSeconds, toDecimalHours } from '../utils/timeUtils';

const ResultCard = ({ result, onSave }) => {
  if (!result) return null;

  const totalSecs = parseTimeToSeconds(result);
  const decHours = toDecimalHours(totalSecs);
  const human = humanDuration(totalSecs);

  const copyToClipboard = (text) => {
    Clipboard.setString(text);
    Alert.alert('Copied!', `"${text}" copied to clipboard.`);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>RESULT</Text>

      <TouchableOpacity onPress={() => copyToClipboard(result)}>
        <Text style={styles.mainResult}>{result}</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>HUMAN</Text>
          <Text style={styles.chipValue}>{human}</Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>DECIMAL HRS</Text>
          <Text style={styles.chipValue}>{decHours}h</Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>SECONDS</Text>
          <Text style={styles.chipValue}>{totalSecs}s</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
        <Text style={styles.saveBtnText}>⊕  SAVE TO HISTORY</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.accentDim,
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    letterSpacing: 3,
    fontFamily: 'monospace',
    marginBottom: spacing.sm,
  },
  mainResult: {
    color: colors.textPrimary,
    fontSize: 44,
    fontFamily: 'monospace',
    letterSpacing: 3,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.sm,
    alignItems: 'center',
  },
  chipLabel: {
    color: colors.textMuted,
    fontSize: 8,
    letterSpacing: 1,
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  chipValue: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 1.5,
    fontWeight: '700',
  },
});

export default ResultCard;
