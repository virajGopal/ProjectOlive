import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, space, radius } from '@/components/teacher-home/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AttendanceRecord {
  studentId: string;
  rollNumber: string;
  fullName: string;
  status: 'P' | 'A';
  date: string;
}

interface HistoryEntry {
  date: string;
  catalogueId: string;
  records: AttendanceRecord[];
}

export default function AttendanceHistory() {
  const { catalogueId } = useLocalSearchParams<{ catalogueId: string }>();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const attendanceKeys = keys.filter(k => k.startsWith(`attendance_${catalogueId}_`));

      const entries: HistoryEntry[] = [];
      for (const key of attendanceKeys) {
        const saved = await AsyncStorage.getItem(key);
        if (saved) {
          const records: AttendanceRecord[] = JSON.parse(saved);
          const date = key.replace(`attendance_${catalogueId}_`, '');
          entries.push({ date, catalogueId: catalogueId || '', records });
        }
      }

      // Sort by date descending (most recent first)
      entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setHistory(entries);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  }, [catalogueId]);

  useEffect(() => {
    let isMounted = true;
    if (catalogueId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadHistory().then(() => {
        if (isMounted) setLoading(false);
      });
    }
    return () => { isMounted = false; };
  }, [catalogueId, loadHistory]);

  const handleDatePress = (entry: HistoryEntry) => {
    setSelectedDate(entry.date);
    setShowDetail(true);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.loadingContainer}>
          <Text style={s.loadingText}>Loading history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.ink} /></Pressable>
        <Text style={s.title}>Attendance History</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {history.length === 0 ? (
          <View style={s.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={colors.muted} />
            <Text style={s.emptyText}>No Attendance Records</Text>
            <Text style={s.emptySub}>Take attendance for a class to see history here.</Text>
          </View>
        ) : (
          <View style={s.historyList}>
            {history.map((entry) => {
              const present = entry.records.filter(r => r.status === 'P').length;
              const absent = entry.records.filter(r => r.status === 'A').length;
              const total = entry.records.length;
              const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

              return (
                <Pressable key={entry.date} style={s.historyCard} onPress={() => handleDatePress(entry)}>
                  <View style={s.historyDate}>
                    <Text style={s.dayText}>{new Date(entry.date).getDate()}</Text>
                    <Text style={s.monthText}>{new Date(entry.date).toLocaleString('default', { month: 'short' })}</Text>
                  </View>
                  <View style={s.historyInfo}>
                    <Text style={s.historyDateText}>{formatDate(entry.date)}</Text>
                    <View style={s.historyStats}>
                      <View style={s.stat}>
                        <Text style={s.statValuePresent}>{present}</Text>
                        <Text style={s.statLabel}>Present</Text>
                      </View>
                      <View style={s.stat}>
                        <Text style={s.statValueAbsent}>{absent}</Text>
                        <Text style={s.statLabel}>Absent</Text>
                      </View>
                      <View style={s.stat}>
                        <Text style={s.statValue}>{percentage}%</Text>
                        <Text style={s.statLabel}>Rate</Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.muted} />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={showDetail}
        animationType="slide"
        transparent={true}
        onRequestClose={() => { setShowDetail(false); setSelectedDate(null); }}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Attendance Details</Text>
              <Pressable onPress={() => { setShowDetail(false); setSelectedDate(null); }} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>
            {selectedDate && (
              <View style={s.modalContent}>
                <Text style={s.modalDate}>{formatDate(selectedDate)}</Text>
                <View style={s.modalList}>
                  {history.find(h => h.date === selectedDate)?.records.map((record) => (
                    <View key={record.studentId} style={s.modalRecord}>
                      <View style={s.modalStudentInfo}>
                        <Text style={s.modalStudentName}>{record.fullName}</Text>
                        <Text style={s.modalStudentRoll}>Roll: {record.rollNumber}</Text>
                      </View>
                      <View style={[
                        s.statusBadge,
                        record.status === 'P' ? s.statusPresent : s.statusAbsent
                      ]}>
                        <Text style={[
                          s.statusText,
                          record.status === 'P' ? s.statusTextPresent : s.statusTextAbsent
                        ]}>
                          {record.status === 'P' ? 'Present' : 'Absent'}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: colors.muted, fontSize: 16 },
  header: { flexDirection: 'row', alignItems: 'center', padding: space.md, gap: space.md },
  title: { fontSize: 20, fontWeight: '800' },
  content: { padding: space.xl },
  emptyState: { alignItems: 'center', padding: space.xxl, backgroundColor: '#fff', borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', borderStyle: 'dashed' },
  emptyText: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: space.md },
  emptySub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  historyList: { gap: space.md },
  historyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  historyDate: { width: 56, height: 56, borderRadius: radius.lg, backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'center', marginRight: space.md },
  dayText: { fontSize: 20, fontWeight: '800', color: colors.ink },
  monthText: { fontSize: 11, color: colors.muted, textTransform: 'uppercase' },
  historyInfo: { flex: 1 },
  historyDateText: { fontSize: 15, fontWeight: '700', color: colors.ink, marginBottom: space.xs },
  historyStats: { flexDirection: 'row', gap: space.lg },
  stat: { alignItems: 'center' },
  statValuePresent: { fontSize: 14, fontWeight: '700', color: colors.lime },
  statValueAbsent: { fontSize: 14, fontWeight: '700', color: '#EF4444' },
  statValue: { fontSize: 14, fontWeight: '700', color: colors.ink },
  statLabel: { fontSize: 11, color: colors.muted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: space.md },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.xl, padding: space.lg, maxHeight: '80%', ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6 } },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  modalContent: { gap: space.md, maxHeight: 400 },
  modalDate: { fontSize: 14, color: colors.muted, textAlign: 'center' },
  modalList: { gap: space.sm },
  modalRecord: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: space.md, backgroundColor: '#fafafa', borderRadius: radius.md },
  modalStudentInfo: { flex: 1 },
  modalStudentName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  modalStudentRoll: { fontSize: 12, color: colors.muted, marginTop: space.xs },
  statusBadge: { paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.pill },
  statusPresent: { backgroundColor: '#ECFDF5' },
  statusAbsent: { backgroundColor: '#FEF2F2' },
  statusText: { fontSize: 12, fontWeight: '700' },
  statusTextPresent: { color: colors.lime },
  statusTextAbsent: { color: '#EF4444' },
});