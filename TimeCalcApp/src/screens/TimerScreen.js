import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../utils/theme';
import { formatSeconds } from '../utils/timeUtils';
import { saveCalculation } from '../database/db';

export default function TimerScreen() {
  const [mode, setMode] = useState('stopwatch'); // 'stopwatch' | 'countdown'
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const [countdownTarget, setCountdownTarget] = useState(300); // 5 min default
  const [remaining, setRemaining] = useState(300);
  const intervalRef = useRef(null);
  const startRef = useRef(null);
  const baseRef = useRef(0);

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  const start = () => {
    if (running) return;
    startRef.current = Date.now();
    setRunning(true);
    intervalRef.current = setInterval(() => {
      const delta = Math.floor((Date.now() - startRef.current) / 1000);
      if (mode === 'stopwatch') {
        setElapsed(baseRef.current + delta);
      } else {
        const rem = countdownTarget - (baseRef.current + delta);
        if (rem <= 0) {
          clearInterval(intervalRef.current);
          setRemaining(0);
          setRunning(false);
          Alert.alert('⏱ Time is up!', 'Countdown finished.');
          return;
        }
        setRemaining(rem);
      }
    }, 250);
  };

  const pause = () => {
    if (!running) return;
    clearInterval(intervalRef.current);
    setRunning(false);
    if (mode === 'stopwatch') {
      baseRef.current = elapsed;
    } else {
      baseRef.current = countdownTarget - remaining;
    }
  };

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setElapsed(0);
    setRemaining(countdownTarget);
    baseRef.current = 0;
    setLaps([]);
  };

  const lap = () => {
    if (!running) return;
    setLaps(prev => [
      { id: prev.length + 1, time: elapsed, split: elapsed - (prev[0]?.time || 0) },
      ...prev,
    ]);
  };

  const handleSave = async () => {
    const val = mode === 'stopwatch' ? elapsed : countdownTarget - remaining;
    if (val === 0) return;
    try {
      await saveCalculation({
        type: mode,
        input1: formatSeconds(val),
        result: formatSeconds(val),
        label: `${mode === 'stopwatch' ? 'Stopwatch' : 'Countdown'}: ${formatSeconds(val)}`,
      });
      Alert.alert('Saved!', 'Time saved to history.');
    } catch {
      Alert.alert('Error', 'Failed to save.');
    }
  };

  const displayTime = mode === 'stopwatch' ? elapsed : remaining;
  const isZero = displayTime === 0;

  const COUNTDOWNS = [
    { label: '1 min',  secs: 60 },
    { label: '5 min',  secs: 300 },
    { label: '10 min', secs: 600 },
    { label: '25 min', secs: 1500 },
    { label: '1 hr',   secs: 3600 },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>TIMER</Text>
          <View style={styles.modeRow}>
            {['stopwatch', 'countdown'].map(m => (
              <TouchableOpacity
                key={m}
                style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
                onPress={() => { if (!running) { setMode(m); reset(); } }}
              >
                <Text style={[styles.modeBtnText, mode === m && styles.modeBtnTextActive]}>
                  {m.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Countdown presets */}
        {mode === 'countdown' && !running && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.presetsScroll}
            contentContainerStyle={styles.presets}
          >
            {COUNTDOWNS.map(c => (
              <TouchableOpacity
                key={c.secs}
                style={[
                  styles.presetBtn,
                  countdownTarget === c.secs && styles.presetBtnActive,
                ]}
                onPress={() => {
                  setCountdownTarget(c.secs);
                  setRemaining(c.secs);
                  baseRef.current = 0;
                }}
              >
                <Text style={[
                  styles.presetBtnText,
                  countdownTarget === c.secs && { color: colors.amber },
                ]}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Clock display */}
        <View style={styles.clockWrap}>
          <View style={[
            styles.clockRing,
            running && { borderColor: mode === 'stopwatch' ? colors.green : colors.amber },
            mode === 'countdown' && remaining < 10 && remaining > 0 && { borderColor: colors.red },
          ]}>
            <Text style={[
              styles.clockText,
              running && { color: mode === 'stopwatch' ? colors.green : colors.amber },
              mode === 'countdown' && remaining < 10 && { color: colors.red },
            ]}>
              {formatSeconds(displayTime)}
            </Text>
            <Text style={styles.clockLabel}>
              {running ? (mode === 'stopwatch' ? 'RUNNING' : 'COUNTING DOWN') : (isZero ? 'READY' : 'PAUSED')}
            </Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {!running ? (
            <TouchableOpacity style={[styles.bigBtn, { backgroundColor: colors.green }]} onPress={start}>
              <Text style={styles.bigBtnText}>{elapsed === 0 && remaining === countdownTarget ? '▶  START' : '▶  RESUME'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.bigBtn, { backgroundColor: colors.amber }]} onPress={pause}>
              <Text style={styles.bigBtnText}>⏸  PAUSE</Text>
            </TouchableOpacity>
          )}

          <View style={styles.smallBtns}>
            {mode === 'stopwatch' && (
              <TouchableOpacity style={styles.smallBtn} onPress={lap} disabled={!running}>
                <Text style={[styles.smallBtnText, !running && { opacity: 0.3 }]}>LAP</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.smallBtn} onPress={reset}>
              <Text style={styles.smallBtnText}>RESET</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.smallBtn, { borderColor: colors.accent }]} onPress={handleSave}>
              <Text style={[styles.smallBtnText, { color: colors.accent }]}>SAVE</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Laps */}
        {laps.length > 0 && (
          <View style={styles.lapsSection}>
            <Text style={styles.lapsTitle}>LAPS</Text>
            {laps.map((l, i) => (
              <View key={l.id} style={styles.lapRow}>
                <Text style={styles.lapNum}>#{String(l.id).padStart(2, '0')}</Text>
                <Text style={styles.lapTime}>{formatSeconds(l.time)}</Text>
                <Text style={[styles.lapSplit, i === 0 && { color: colors.green }]}>
                  +{formatSeconds(l.split)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, paddingBottom: 40 },

  header: { marginBottom: spacing.lg },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: spacing.md,
  },
  modeRow: { flexDirection: 'row', gap: spacing.sm },
  modeBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: colors.surface, borderColor: colors.textSecondary },
  modeBtnText: { color: colors.textMuted, fontSize: 11, fontFamily: 'monospace', letterSpacing: 1 },
  modeBtnTextActive: { color: colors.textPrimary },

  presetsScroll: { marginBottom: spacing.lg },
  presets: { flexDirection: 'row', gap: spacing.sm, paddingVertical: 4 },
  presetBtn: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  presetBtnActive: { borderColor: colors.amber, backgroundColor: colors.amberDim },
  presetBtnText: { color: colors.textSecondary, fontSize: 12, fontFamily: 'monospace' },

  clockWrap: { alignItems: 'center', marginBottom: spacing.xl },
  clockRing: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 3,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  clockText: {
    color: colors.textPrimary,
    fontSize: 36,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 3,
  },
  clockLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 2,
    marginTop: spacing.xs,
  },

  controls: { gap: spacing.md },
  bigBtn: {
    borderRadius: radius.md,
    paddingVertical: spacing.md + 4,
    alignItems: 'center',
  },
  bigBtnText: {
    color: '#000',
    fontSize: 16,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 3,
  },
  smallBtns: { flexDirection: 'row', gap: spacing.sm },
  smallBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  smallBtnText: { color: colors.textSecondary, fontSize: 12, fontFamily: 'monospace', letterSpacing: 1 },

  lapsSection: { marginTop: spacing.xl },
  lapsTitle: {
    color: colors.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    fontFamily: 'monospace',
    marginBottom: spacing.sm,
  },
  lapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lapNum: { color: colors.textMuted, fontSize: 12, fontFamily: 'monospace', width: 36 },
  lapTime: { flex: 1, color: colors.textPrimary, fontSize: 16, fontFamily: 'monospace', letterSpacing: 1 },
  lapSplit: { color: colors.textSecondary, fontSize: 13, fontFamily: 'monospace' },
});
