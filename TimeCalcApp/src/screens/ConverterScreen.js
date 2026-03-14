import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../utils/theme';
import {
  parseTimeToSeconds, formatSeconds, toDecimalHours,
  decimalHoursToSeconds, secondsToComponents,
} from '../utils/timeUtils';
import { saveCalculation } from '../database/db';

const Section = ({ title, children }) => (
  <View style={sStyles.section}>
    <Text style={sStyles.sectionTitle}>{title}</Text>
    <View style={sStyles.sectionBody}>{children}</View>
  </View>
);

const Row = ({ label, value, accent, onCopy }) => (
  <TouchableOpacity style={sStyles.row} onPress={onCopy} activeOpacity={0.7}>
    <Text style={sStyles.rowLabel}>{label}</Text>
    <Text style={[sStyles.rowValue, accent && { color: accent }]}>{value}</Text>
  </TouchableOpacity>
);

export default function ConverterScreen() {
  const [input, setInput] = useState('');
  const [inputType, setInputType] = useState('hhmmss'); // 'hhmmss' | 'seconds' | 'decimal'

  const getSeconds = () => {
    if (!input) return null;
    switch (inputType) {
      case 'hhmmss':  return parseTimeToSeconds(input);
      case 'seconds': return parseInt(input, 10) || 0;
      case 'decimal': return decimalHoursToSeconds(input);
      default: return null;
    }
  };

  const totalSeconds = getSeconds();
  const isValid = totalSeconds !== null && !isNaN(totalSeconds);

  const hhmmss = isValid ? formatSeconds(totalSeconds) : '—';
  const secs   = isValid ? `${totalSeconds}` : '—';
  const decHrs = isValid ? `${toDecimalHours(totalSeconds)}` : '—';
  const { hours, minutes, seconds } = isValid
    ? secondsToComponents(totalSeconds)
    : { hours: 0, minutes: 0, seconds: 0 };
  const decMinutes = isValid ? (totalSeconds / 60).toFixed(4) : '—';
  const decDays    = isValid ? (totalSeconds / 86400).toFixed(6) : '—';

  const handleSave = async () => {
    if (!isValid) return;
    try {
      await saveCalculation({
        type: 'conversion',
        input1: input,
        operation: `from_${inputType}`,
        result: hhmmss,
        label: `Convert ${input} (${inputType}) → ${hhmmss}`,
      });
      Alert.alert('Saved!', 'Conversion saved to history.');
    } catch {
      Alert.alert('Error', 'Failed to save.');
    }
  };

  const TYPES = [
    { id: 'hhmmss',  label: 'HH:MM:SS', placeholder: '01:30:00' },
    { id: 'seconds', label: 'SECONDS',  placeholder: '5400' },
    { id: 'decimal', label: 'DEC HRS',  placeholder: '1.5' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>CONVERTER</Text>
          <Text style={styles.subtitle}>Any unit → all units</Text>
        </View>

        {/* Input type selector */}
        <View style={styles.typeRow}>
          {TYPES.map(t => (
            <TouchableOpacity
              key={t.id}
              style={[
                styles.typeBtn,
                inputType === t.id && styles.typeBtnActive,
              ]}
              onPress={() => { setInputType(t.id); setInput(''); }}
            >
              <Text style={[
                styles.typeBtnText,
                inputType === t.id && styles.typeBtnTextActive,
              ]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Input */}
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.mainInput}
            value={input}
            onChangeText={setInput}
            placeholder={TYPES.find(t => t.id === inputType)?.placeholder}
            placeholderTextColor={colors.textMuted}
            keyboardType={inputType === 'hhmmss' ? 'numbers-and-punctuation' : 'decimal-pad'}
          />
        </View>

        {/* Conversions */}
        {isValid && (
          <>
            <Section title="↔  STANDARD FORMATS">
              <Row label="HH:MM:SS"       value={hhmmss}   accent={colors.cyan} />
              <Row label="Total Seconds"  value={secs + ' s'} />
              <Row label="Decimal Hours"  value={decHrs + ' h'} accent={colors.accent} />
              <Row label="Decimal Minutes" value={decMinutes + ' m'} />
              <Row label="Decimal Days"   value={decDays + ' d'} />
            </Section>

            <Section title="⏱  COMPONENTS">
              <Row label="Hours"   value={`${hours}`} />
              <Row label="Minutes" value={`${minutes}`} />
              <Row label="Seconds" value={`${seconds}`} />
            </Section>

            <Section title="⊞  PAYROLL / BILLING">
              <Row label="Quarter-hours" value={`${(totalSeconds / 900).toFixed(2)}`} />
              <Row label="10-min blocks"  value={`${(totalSeconds / 600).toFixed(2)}`} />
              <Row label="6-min units (1/10th h)" value={`${(totalSeconds / 360).toFixed(2)}`} />
            </Section>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>⊕  SAVE CONVERSION</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  container: { padding: spacing.lg, paddingBottom: 40 },

  header: { marginBottom: spacing.xl },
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
    letterSpacing: 2,
  },

  typeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  typeBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  typeBtnActive: { backgroundColor: colors.cyan, borderColor: colors.cyan },
  typeBtnText: { color: colors.textSecondary, fontSize: 10, fontFamily: 'monospace', letterSpacing: 1 },
  typeBtnTextActive: { color: '#000', fontWeight: '900' },

  inputWrap: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.cyan,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    shadowColor: colors.cyan,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  mainInput: {
    color: colors.cyan,
    fontSize: 36,
    fontFamily: 'monospace',
    paddingVertical: spacing.md,
    letterSpacing: 3,
  },

  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 1.5,
    fontWeight: '700',
  },
});

const sStyles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    fontFamily: 'monospace',
    marginBottom: spacing.sm,
  },
  sectionBody: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: { color: colors.textSecondary, fontSize: 13, fontFamily: 'monospace' },
  rowValue: { color: colors.textPrimary, fontSize: 15, fontFamily: 'monospace', fontWeight: '700' },
});
