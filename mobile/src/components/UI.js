import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function Button({ title, onPress, kind = 'primary', disabled, style }) {
  const outline = kind === 'outline';
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={[s.btn, outline && s.btnOutline, disabled && { opacity: 0.5 }, style]}>
      <Text style={[s.btnText, outline && { color: colors.accent }]}>{title}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.ink, fontWeight: '600', fontSize: 14 },
  chipTextActive: { color: '#fff' },
  btn: { backgroundColor: colors.accent, borderRadius: 10, padding: 15, alignItems: 'center' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.accent },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
