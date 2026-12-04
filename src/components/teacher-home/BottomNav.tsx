import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from './theme';

export interface TabItem {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export const TABS: TabItem[] = [
  { key: 'Home', label: 'Home', icon: 'home' },
  { key: 'Attendance', label: 'Attendance', icon: 'checkbox' },
  { key: 'Scanner', label: 'Scanner', icon: 'scan' },
  { key: 'Chatroom', label: 'Chatroom', icon: 'chatbubbles' },
  { key: 'Profile', label: 'Profile', icon: 'person' },
];

interface BottomNavProps {
  active?: string;
  onTabPress?: (key: string) => void;
}

export default function BottomNav({ active = 'Home', onTabPress }: BottomNavProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {TABS.map((t) => {
        const on = t.key === active;
        const iconName = on ? t.icon : (`${t.icon}-outline` as keyof typeof Ionicons.glyphMap);
        return (
          <Pressable
            key={t.key}
            style={s.item}
            onPress={() => onTabPress?.(t.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}>
            <View style={[s.iconWrap, on && s.iconWrapOn]}>
              <Ionicons name={iconName} size={20} color={on ? colors.lime : colors.muted} />
            </View>
            <Text style={[s.label, on && s.labelOn]} numberOfLines={1}>
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: 10,
    paddingHorizontal: 6,
    ...shadow,
    shadowOffset: { width: 0, height: -4 },
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  iconWrap: {
    width: 46,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapOn: { backgroundColor: colors.ink },
  label: { fontSize: 10.5, color: colors.muted, fontWeight: '500' },
  labelOn: { color: colors.ink, fontWeight: '700' },
});
