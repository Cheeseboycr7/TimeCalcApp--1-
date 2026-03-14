import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TimeInput from '../components/TimeInput';
import ResultCard from '../components/ResultCard';
import { colors, radius, spacing } from '../utils/theme';
import {
  addTimes, subtractTimes, multiplyTime, divideTime,
  parseTimeToSeconds, formatSeconds,
} from '../utils/timeUtils';
import { saveCalculation } from '../database/db';

const OPERATIONS = [
  { id: 'add',      label: '+',  title: 'ADD',      color: colors.green },
  { id: 'subtract', label: '−',  title: 'SUBTRACT', color: colors.red },
  { id: 'multiply', label: '×',  title: 'MULTIPLY', color: colors.amber },
  { id: 'divide',   label: '÷',  title: 'DIVIDE',   color: colors.cyan },
];

export default function CalculatorScreen() {
  const [time1, setTime1] = useState('');
  const [time2, setTime2] = useState('');
  const [factor, setFactor] = useState('');
  const [operation, setOperation] = useState('add');
  const [result, setResult] = useState(null);

  const activeOp = OPERATIONS.find(o => o.id === operation);
  const needsFactor = operation === 'multiply' || operation === 'divide';

  const calculate = () => {
    if (!time1) {
      Alert.alert('Missing input', 'Please enter a time value.');
      return;
    }

    let res;
    switch (operation) {
      case 'add':
        if (!time2) { Alert.alert('Missing input', 'Please enter Time 2.'); return; }
        res = addTimes(time1, time2);
        break;
      case 'subtract':
        if (!time2) { Alert.alert('Missing input', 'Please enter Time 2.'); return; }
        res = subtractTimes(time1, time2);
        break;
      case 'multiply':
        if (!factor) { Alert.alert('Missing input', 'Please enter a factor.'); return; }
        res = multiplyTime(time1, parseFloat(factor));
        break;
      case 'divide':
        if (!factor) { Alert.alert('Missing input', 'Please enter a divisor.'); return; }
        res = divideTime(time1, parseFloat(factor));
        break;
      default:
        return;
    }
    setResult(res);
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      await saveCalculation({
        type: 'arithmetic',
        input1: time1,
        input2: needsFactor ? factor : time2,
        operation,
        result,
        label: `${time1} ${activeOp.label} ${needsFactor ? factor : time2}`,
      });
      Alert.alert('Saved!', 'Calculation saved to history.');
    } catch (e) {
      Alert.alert('Error', 'Failed to save calculation.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>TIME CALC</Text>
          <Text style={styles.subtitle}>Arithmetic for humans</Text>
        </View>

        {/* Operation selector */}
        <View style={styles.opRow}>
          {OPERATIONS.map(op => (
            <TouchableOpacity
              key={op.id}
              style={[
                styles.opBtn,
                { borderColor: op.color },
                operation === op.id && { backgroundColor: op.color },
              ]}
              onPress={() => { setOperation(op.id); setResult(null); }}
            >
              <Text style={[
                styles.opSymbol,
                { color: operation === op.id ? '#fff' : op.color },
              ]}>
                {op.label}
              </Text>
              <Text style={[
                styles.opLabel,
                { color: operation === op.id ? '#fff' : op.color },
              ]}>
                {op.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Inputs */}
        <View style={styles.inputs}>
          <TimeInput
            label="Time 1"
            value={time1}
            onChange={setTime1}
            color={activeOp.color}
          />

          {needsFactor ? (
            <View>
              <Text style={styles.inputLabel}>
                {operation === 'multiply' ? 'FACTOR' : 'DIVISOR'}
              </Text>
              <View style={[styles.factorContainer, { borderColor: activeOp.color }]}>
                <TextInput
                  style={[styles.factorInput, { color: activeOp.color }]}
                  value={factor}
                  onChangeText={setFactor}
                  placeholder="e.g. 1.5"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          ) : (
            <>
              <View style={styles.opIndicator}>
                <Text style={[styles.opIndicatorText, { color: activeOp.color }]}>
                  {activeOp.label}
                </Text>
              </View>
              <TimeInput
                label="Time 2"
                value={time2}
                onChange={setTime2}
                color={activeOp.color}
              />
            </>
          )}
        </View>

        {/* Calculate button */}
        <TouchableOpacity
          style={[styles.calcBtn, { backgroundColor: activeOp.color }]}
          onPress={calculate}
          activeOpacity={0.85}
        >
          <Text style={styles.calcBtnText}>= CALCULATE</Text>
        </TouchableOpacity>

        {/* Result */}
        <ResultCard result={result} onSave={handleSave} />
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

  opRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  opBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  opSymbol: { fontSize: 20, fontWeight: '900', fontFamily: 'monospace' },
  opLabel: { fontSize: 8, letterSpacing: 1, fontFamily: 'monospace', marginTop: 2 },

  inputs: { gap: 0 },

  opIndicator: {
    alignItems: 'center',
    marginVertical: spacing.xs,
  },
  opIndicatorText: {
    fontSize: 24,
    fontFamily: 'monospace',
    fontWeight: '900',
  },

  inputLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
    fontFamily: 'monospace',
  },
  factorContainer: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  factorInput: {
    fontSize: 26,
    fontFamily: 'monospace',
    paddingVertical: spacing.md,
    letterSpacing: 2,
  },

  calcBtn: {
    borderRadius: radius.md,
    paddingVertical: spacing.md + 4,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  calcBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 3,
  },
});
