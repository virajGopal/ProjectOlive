import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, space } from './theme';
import { TeacherNotice } from './mockData';

function getStatus(n: TeacherNotice) {
  if (n.submitted) return { label: 'Submitted', bg: colors.lime, fg: colors.ink };
  if (n.daysLeft <= 2) return { label: 'Due Soon', bg: colors.ink, fg: colors.lime };
  return { label: 'Pending', bg: colors.sageSoft, fg: colors.ink };
}

function remainingText(n: TeacherNotice) {
  if (n.submitted) return 'Completed';
  if (n.daysLeft <= 0) return 'Due today';
  return n.daysLeft === 1 ? '1 day left' : `${n.daysLeft} days left`;
}

export default function NoticeCard({ notice }: { notice: TeacherNotice }) {
  const status = getStatus(notice);
  return (
    <View style={s.card}>
      <View style={s.top}>
        <View style={s.subject}>
          <Text style={s.subjectText} numberOfLines={1}>{notice.subject}</Text>
        </View>
        <View style={[s.pill, { backgroundColor: status.bg }]}>
          <Text style={[s.pillText, { color: status.fg }]}>{status.label}</Text>
        </View>
      </View>
      <Text style={s.title} numberOfLines={2}>{notice.title}</Text>
      <View style={s.bottom}>
        <View style={s.meta}>
          <Ionicons name="calendar-outline" size={14} color={colors.muted} />
          <Text style={s.metaText}>{notice.deadline}</Text>
        </View>
        <View style={s.meta}>
          <Ionicons name="time-outline" size={14} color={colors.ink} />
          <Text style={[s.metaText, s.remaining]}>{remainingText(notice)}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  subject: {
    flexShrink: 1,
    backgroundColor: colors.limeSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  subjectText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  pill: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 11, fontWeight: '700' },
  title: { marginTop: space.md, fontSize: 16, fontWeight: '700', color: colors.ink },
  bottom: { marginTop: space.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, color: colors.muted },
  remaining: { color: colors.ink, fontWeight: '700' },
});
