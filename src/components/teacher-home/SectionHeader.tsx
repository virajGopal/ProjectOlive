import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, space } from './theme';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export default function SectionHeader({ title, actionLabel, onActionPress }: SectionHeaderProps) {
  return (
    <View style={s.row}>
      <Text style={s.title}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onActionPress} hitSlop={8}>
          <Text style={s.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.md,
  },
  title: { fontSize: 19, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  action: { fontSize: 13, fontWeight: '600', color: colors.ink, textDecorationLine: 'underline' },
});
