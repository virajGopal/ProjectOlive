import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, space } from './theme';

interface HeaderProps {
  greeting: string;
  name: string;
  unread?: number;
  onBellPress?: () => void;
  onLogoutPress?: () => void;
}

export default function Header({
  greeting,
  name,
  unread = 0,
  onBellPress,
  onLogoutPress,
}: HeaderProps) {
  return (
    <View>
      <View style={s.top}>
        <View style={s.logo}>
          <View style={s.logoIcon}>
            <Ionicons name="leaf" size={16} color={colors.ink} />
          </View>
          <Text style={s.logoText}>OLIVE</Text>
        </View>
        <View style={s.topActions}>
          <Pressable
            onPress={onBellPress}
            style={s.bell}
            accessibilityLabel="Notifications"
            hitSlop={8}>
            <Ionicons name="notifications-outline" size={20} color={colors.ink} />
            {unread > 0 && <View style={s.dot} />}
          </Pressable>
          {onLogoutPress && (
            <Pressable
              onPress={onLogoutPress}
              style={s.logoutBtn}
              accessibilityLabel="Sign Out"
              hitSlop={8}>
              <Ionicons name="log-out-outline" size={19} color={colors.ink} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={s.hero}>
        <Text style={s.greeting}>{greeting}</Text>
        <Text style={s.name}>{name}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.lg,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.ink,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  bell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.lime,
  },
  hero: {
    backgroundColor: colors.lime,
    borderRadius: radius.xl,
    paddingHorizontal: space.xl,
    paddingVertical: space.xl + 4,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  name: {
    marginTop: 4,
    fontSize: 15,
    color: colors.inkSoft,
    opacity: 0.75,
  },
});
