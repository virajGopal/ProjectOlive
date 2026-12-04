import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, space } from './theme';
import { Activity } from './mockData';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  attendance: 'checkmark-done-outline',
  message: 'chatbubble-ellipses-outline',
  submission: 'document-text-outline',
};

export default function ActivityItem({ item, isLast }: { item: Activity; isLast?: boolean }) {
  return (
    <View style={[s.row, !isLast && s.divider]}>
      <View style={s.icon}>
        <Ionicons name={ICONS[item.type] || 'ellipse-outline'} size={18} color={colors.ink} />
      </View>
      <View style={s.body}>
        <Text style={s.title} numberOfLines={1}>{item.title}</Text>
        <Text style={s.sub} numberOfLines={1}>{item.subtitle}</Text>
      </View>
      <Text style={s.time}>{item.time}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, gap: space.md },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.sageSoft },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.limeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  title: { fontSize: 14, fontWeight: '600', color: colors.ink },
  sub: { marginTop: 2, fontSize: 12, color: colors.muted },
  time: { fontSize: 11, color: colors.muted },
});
