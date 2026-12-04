import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, space, shadow } from './theme';

type VariantType = 'light' | 'lime' | 'dark';

const VARIANTS = {
  light: { bg: colors.card, fg: colors.ink, sub: colors.muted, chip: colors.sageSoft, icon: colors.ink },
  lime: { bg: colors.lime, fg: colors.ink, sub: colors.inkSoft, chip: colors.ink, icon: colors.lime },
  dark: { bg: colors.ink, fg: '#fff', sub: colors.onDarkMuted, chip: colors.inkSoft, icon: colors.lime },
};

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number | string;
  variant?: VariantType;
}

export default function StatCard({ icon, label, value, variant = 'light' }: StatCardProps) {
  const v = VARIANTS[variant];
  return (
    <View style={[s.card, { backgroundColor: v.bg }, variant === 'light' && shadow]}>
      <View style={[s.chip, { backgroundColor: v.chip }]}>
        <Ionicons name={icon} size={16} color={v.icon} />
      </View>
      <Text style={[s.value, { color: v.fg }]}>{value}</Text>
      <Text style={[s.label, { color: v.sub }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { flex: 1, borderRadius: radius.lg, padding: space.md + 2 },
  chip: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  value: { marginTop: space.md, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  label: { marginTop: 2, fontSize: 12 },
});
