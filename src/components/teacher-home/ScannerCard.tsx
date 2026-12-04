import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, space } from './theme';

interface ScannerCardProps {
  active: boolean;
  alerts: number;
  onOpen?: () => void;
}

export default function ScannerCard({ active, alerts, onOpen }: ScannerCardProps) {
  return (
    <View style={s.card}>
      <View style={s.top}>
        <View style={s.iconWrap}>
          <Ionicons name="scan-outline" size={22} color={colors.ink} />
        </View>
        <View style={s.status}>
          <View style={[s.dot, { backgroundColor: active ? colors.lime : colors.onDarkMuted }]} />
          <Text style={s.statusText}>{active ? 'Active' : 'Inactive'}</Text>
        </View>
      </View>

      <Text style={s.title}>AI Classroom Scanner</Text>
      <Text style={s.sub}>Watching engagement and behaviour in real time</Text>

      <View style={s.alertRow}>
        <Text style={s.alertNum}>{alerts}</Text>
        <Text style={s.alertLabel}>alerts detected{'\n'}today</Text>
      </View>

      <Pressable
        onPress={onOpen}
        style={({ pressed }) => [s.btn, pressed && { opacity: 0.85 }]}
        accessibilityRole="button">
        <Text style={s.btnText}>Open Scanner</Text>
        <View style={s.arrow}>
          <Ionicons name="arrow-forward" size={14} color={colors.lime} />
        </View>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.ink, borderRadius: radius.xl, padding: space.xl },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.inkSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  title: { marginTop: space.lg, color: '#fff', fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  sub: { marginTop: 4, color: colors.onDarkMuted, fontSize: 13 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.lg, marginBottom: space.lg },
  alertNum: { color: colors.lime, fontSize: 44, fontWeight: '800', letterSpacing: -1 },
  alertLabel: { color: colors.onDarkMuted, fontSize: 13, lineHeight: 18 },
  btn: {
    backgroundColor: colors.lime,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingLeft: space.xl,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  btnText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
