import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, space, radius } from '@/components/teacher-home/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Student {
  id: string;
  fullName: string;
  rollNumber: string;
  enrollmentNumber: string;
  email?: string;
  phone?: string;
  parentName?: string;
}

interface AttendanceRecord {
  studentId: string;
  rollNumber: string;
  fullName: string;
  status: 'P' | 'A';
  date: string;
}

export default function StudentReport() {
  const { catalogueId, studentId } = useLocalSearchParams<{ catalogueId: string; studentId: string }>();
  const [student, setStudent] = useState<Student | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDateRange, setShowDateRange] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: '',
  });

  const loadStudentAndRecords = useCallback(async () => {
    try {
      // Load student info
      const studentsKey = `students_${catalogueId}`;
      const studentsSaved = await AsyncStorage.getItem(studentsKey);
      if (studentsSaved) {
        const students: Student[] = JSON.parse(studentsSaved);
        const foundStudent = students.find(s => s.id === studentId);
        if (foundStudent) {
          setStudent(foundStudent);
        }
      }

      // Load all attendance records for this catalogue
      const keys = await AsyncStorage.getAllKeys();
      const attendanceKeys = keys.filter(k => k.startsWith(`attendance_${catalogueId}_`));

      const allRecords: AttendanceRecord[] = [];
      for (const key of attendanceKeys) {
        const saved = await AsyncStorage.getItem(key);
        if (saved) {
          const records: AttendanceRecord[] = JSON.parse(saved);
          allRecords.push(...records);
        }
      }

      // Filter for this student
      const studentRecords = allRecords.filter(r => r.studentId === studentId);
      studentRecords.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setRecords(studentRecords);
    } catch (error) {
      console.error('Failed to load student report:', error);
    } finally {
      setLoading(false);
    }
  }, [catalogueId, studentId]);

  useEffect(() => {
    if (catalogueId && studentId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadStudentAndRecords();
    }
  }, [catalogueId, studentId, loadStudentAndRecords]);

  const getFilteredRecords = () => {
    if (!dateRange.start && !dateRange.end) return records;

    return records.filter(r => {
      const recordDate = new Date(r.date);
      const startDate = dateRange.start ? new Date(dateRange.start) : new Date(0);
      const endDate = dateRange.end ? new Date(dateRange.end) : new Date(8640000000000000);
      return recordDate >= startDate && recordDate <= endDate;
    });
  };

  const filteredRecords = getFilteredRecords();

  const present = filteredRecords.filter(r => r.status === 'P').length;
  const absent = filteredRecords.filter(r => r.status === 'A').length;
  const total = filteredRecords.length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.loadingContainer}>
          <Text style={s.loadingText}>Loading report...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!student) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.loadingContainer}>
          <Text style={s.loadingText}>Student not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.ink} /></Pressable>
        <Text style={s.title}>Student Report</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {/* Student Info Card */}
        <View style={s.infoCard}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{student.fullName.charAt(0)}</Text>
          </View>
          <View style={s.infoText}>
            <Text style={s.studentName}>{student.fullName}</Text>
            <Text style={s.studentDetail}>Roll: {student.rollNumber}  •  Enrollment: {student.enrollmentNumber}</Text>
            {student.email && <Text style={s.studentDetail}>Email: {student.email}</Text>}
            {student.phone && <Text style={s.studentDetail}>Phone: {student.phone}</Text>}
            {student.parentName && <Text style={s.studentDetail}>Parent: {student.parentName}</Text>}
          </View>
        </View>

        {/* Stats Summary */}
        <View style={s.statsGrid}>
          <View style={[s.statCard, s.statTotal]}>
            <Text style={s.statValue}>{total}</Text>
            <Text style={s.statLabel}>Total Sessions</Text>
          </View>
          <View style={[s.statCard, s.statPresent]}>
            <Text style={s.statValue}>{present}</Text>
            <Text style={s.statLabel}>Present</Text>
          </View>
          <View style={[s.statCard, s.statAbsent]}>
            <Text style={s.statValue}>{absent}</Text>
            <Text style={s.statLabel}>Absent</Text>
          </View>
          <View style={[s.statCard, s.statRate]}>
            <Text style={s.statValue}>{percentage}%</Text>
            <Text style={s.statLabel}>Attendance Rate</Text>
          </View>
        </View>

        {/* Filter & Actions */}
        <View style={s.filterRow}>
          <Pressable style={s.filterBtn} onPress={() => setShowDateRange(true)}>
            <Ionicons name="calendar-outline" size={18} color={colors.ink} />
            <Text style={s.filterBtnText}>Date Range</Text>
          </Pressable>
          {dateRange.start || dateRange.end ? (
            <Pressable style={s.clearFilter} onPress={() => setDateRange({ start: '', end: '' })}>
              <Text style={s.clearFilterText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Attendance List */}
        <Text style={s.sectionTitle}>Attendance Records</Text>
        {filteredRecords.length === 0 ? (
          <View style={s.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={colors.muted} />
            <Text style={s.emptyText}>No Records Found</Text>
            <Text style={s.emptySub}>No attendance records for this student in the selected date range.</Text>
          </View>
        ) : (
          <View style={s.recordsList}>
            {filteredRecords.map((record) => (
              <View key={record.date} style={[
                s.recordCard,
                record.status === 'P' ? s.recordPresent : s.recordAbsent
              ]}>
                <View style={s.recordDate}>
                  <Text style={s.recordDay}>{new Date(record.date).getDate()}</Text>
                  <Text style={s.recordMonth}>{new Date(record.date).toLocaleString('default', { month: 'short' })}</Text>
                </View>
                <View style={s.recordInfo}>
                  <Text style={s.recordDateText}>{formatDate(record.date)}</Text>
                  <View style={s.recordStatus}>
                    <View style={[
                      s.statusDot,
                      record.status === 'P' ? s.statusDotPresent : s.statusDotAbsent
                    ]} />
                    <Text style={[
                      s.statusText,
                      record.status === 'P' ? s.statusTextPresent : s.statusTextAbsent
                    ]}>
                      {record.status === 'P' ? 'Present' : 'Absent'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Date Range Modal */}
      <Modal
        visible={showDateRange}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDateRange(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Select Date Range</Text>
              <Pressable onPress={() => setShowDateRange(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>
            <View style={s.modalContent}>
              <View style={s.dateField}>
                <Text style={s.fieldLabel}>Start Date</Text>
                <TextInput
                  style={s.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={dateRange.start}
                  onChangeText={(val) => setDateRange({ ...dateRange, start: val })}
                  keyboardType="numeric"
                />
              </View>
              <View style={s.dateField}>
                <Text style={s.fieldLabel}>End Date</Text>
                <TextInput
                  style={s.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={dateRange.end}
                  onChangeText={(val) => setDateRange({ ...dateRange, end: val })}
                  keyboardType="numeric"
                />
              </View>
            </View>
            <View style={s.modalActions}>
              <Pressable style={s.modalCancel} onPress={() => setShowDateRange(false)}>
                <Text style={s.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={s.modalSave} onPress={() => setShowDateRange(false)}>
                <Text style={s.modalSaveText}>Apply</Text>
              </Pressable>
            </View>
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
  infoCard: { flexDirection: 'row', backgroundColor: '#fff', padding: space.lg, borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', marginBottom: space.xl },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center', marginRight: space.md },
  avatarText: { fontSize: 22, fontWeight: '800', color: colors.ink },
  infoText: { flex: 1 },
  studentName: { fontSize: 18, fontWeight: '800', color: colors.ink },
  studentDetail: { fontSize: 13, color: colors.muted, marginTop: space.xs },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginBottom: space.lg },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee', alignItems: 'center' },
  statTotal: { borderColor: colors.ink },
  statPresent: { borderColor: colors.lime },
  statAbsent: { borderColor: '#EF4444' },
  statRate: { borderColor: '#3B82F6' },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.ink },
  statLabel: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  filterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: '#fff', paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.pill, borderWidth: 1, borderColor: '#eee' },
  filterBtnText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  clearFilter: { paddingHorizontal: space.md, paddingVertical: space.sm },
  clearFilterText: { fontSize: 13, fontWeight: '600', color: colors.muted },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: space.md },
  emptyState: { alignItems: 'center', padding: space.xxl, backgroundColor: '#fff', borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', borderStyle: 'dashed' },
  emptyText: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: space.md },
  emptySub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  recordsList: { gap: space.sm },
  recordCard: { flexDirection: 'row', alignItems: 'center', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  recordPresent: { backgroundColor: '#ECFDF5', borderColor: colors.lime },
  recordAbsent: { backgroundColor: '#FEF2F2', borderColor: '#EF4444' },
  recordDate: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginRight: space.md },
  recordDay: { fontSize: 16, fontWeight: '800', color: colors.ink },
  recordMonth: { fontSize: 10, color: colors.muted, textTransform: 'uppercase' },
  recordInfo: { flex: 1 },
  recordDateText: { fontSize: 13, color: colors.muted },
  recordStatus: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.xs },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusDotPresent: { backgroundColor: colors.lime },
  statusDotAbsent: { backgroundColor: '#EF4444' },
  statusText: { fontSize: 12, fontWeight: '700' },
  statusTextPresent: { color: colors.lime },
  statusTextAbsent: { color: '#EF4444' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: space.md },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.xl, padding: space.lg, width: '100%', maxWidth: 380, ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6 } },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  modalContent: { gap: space.md },
  dateField: { gap: space.xs },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.ink },
  dateInput: { backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee', fontSize: 15 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.md, marginTop: space.lg, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: space.lg },
  modalCancel: { paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.ink },
  modalCancelText: { color: colors.ink, fontWeight: '700' },
  modalSave: { backgroundColor: colors.ink, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.pill },
  modalSaveText: { color: '#fff', fontWeight: '700' },
});