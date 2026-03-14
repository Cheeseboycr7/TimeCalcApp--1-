import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, spacing } from '../utils/theme';
import { parseTimeToSeconds, formatSeconds } from '../utils/timeUtils';

const TimeInput = ({ label, value, onChange, color = colors.accent }) => {
  const [focused, setFocused] = useState(false);

  const handleChange = (text) => {
    // Allow only digits and colons
    const cleaned = text.replace(/[^0-9:]/g, '');
    onChange(cleaned);
  };

  const handleBlur = () => {
    setFocused(false);
    // Auto-format on blur if we have a plain number
    if (value && !value.includes(':')) {
      const secs = parseInt(value, 10) || 0;
      onChange(formatSeconds(secs));
    }
  };

  return (
    <View style={styles.wrapper}>
      {label && <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>}
      <View style={[
        styles.inputContainer,
        { borderColor: focused ? color : colors.border },
        focused && { shadowColor: color, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 },
      ]}>
        <TextInput
          style={[styles.input, { color: color }]}
          value={value}
          onChangeText={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          placeholder="HH:MM:SS"
          placeholderTextColor={colors.textMuted}
          keyboardType="numbers-and-punctuation"
          returnKeyType="done"
        />
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => onChange('')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.clearText}>✕</Text>
        </TouchableOpacity>
      </View>
      {value ? (
        <Text style={styles.preview}>
          ≈ {parseTimeToSeconds(value)}s
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
    fontFamily: 'monospace',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 26,
    fontFamily: 'monospace',
    paddingVertical: spacing.md,
    letterSpacing: 2,
  },
  clearBtn: {
    padding: spacing.xs,
  },
  clearText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  preview: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'monospace',
    marginTop: 4,
    marginLeft: 4,
  },
});

export default TimeInput;
