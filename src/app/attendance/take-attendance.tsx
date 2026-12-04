import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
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

export default function TakeAttendance() {
  const { catalogueId } = useLocalSearchParams<{ catalogueId: string }>();
  const [step, setStep] = useState(1);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, 'P' | 'A'>>({});
  const [loading, setLoading] = useState(true);
  const [date] = useState(() => new Date().toISOString().split('T')[0]);

  const loadStudents = useCallback(async () => {
    try {
      const key = `students_${catalogueId}`;
      const saved = await AsyncStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        setStudents(parsed);
        // Initialize attendance state for all students
        const initialAttendance: Record<string, 'P' | 'A'> = {};
        parsed.forEach((s: Student) => {
          initialAttendance[s.rollNumber] = 'P'; // Default to Present
        });
        setAttendance(initialAttendance);
      }
    } catch (error) {
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  }, [catalogueId]);

  useEffect(() => {
    if (catalogueId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadStudents();
    }
  }, [catalogueId, loadStudents]);

  const saveAttendance = async () => {
    try {
      const today = date;
      const records: AttendanceRecord[] = students.map(s => ({
        studentId: s.id,
        rollNumber: s.rollNumber,
        fullName: s.fullName,
        status: attendance[s.rollNumber] || 'A',
        date: today,
      }));

      const key = `attendance_${catalogueId}_${today}`;
      await AsyncStorage.setItem(key, JSON.stringify(records));

      Alert.alert('Success', 'Attendance saved successfully!');
      setStep(2);
    } catch (error) {
      console.error('Failed to save attendance:', error);
      Alert.alert('Error', 'Failed to save attendance');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.loadingContainer}>
          <Text style={s.loadingText}>Loading students...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.ink} /></Pressable>
        <Text style={s.title}>Take Attendance</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {step === 1 ? (
          <View>
            <View style={s.dateRow}>
              <Text style={s.dateLabel}>Date: </Text>
              <Text style={s.dateValue}>{new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Text>
            </View>
            <Text style={s.label}>Mark Attendance</Text>
            {students.length === 0 ? (
              <View style={s.emptyState}>
                <Ionicons name="people-outline" size={48} color={colors.muted} />
                <Text style={s.emptyText}>No Students Registered</Text>
                <Text style={s.emptySub}>Add students in Register Students first.</Text>
              </View>
            ) : (
              <>
                {students.map((student) => (
                  <View key={student.rollNumber} style={[
                    s.row,
                    attendance[student.rollNumber] === 'P' ? s.rowPresent : attendance[student.rollNumber] === 'A' ? s.rowAbsent : {}
                  ]}>
                    <View style={s.studentInfo}>
                      <Text style={s.studentName}>{student.fullName}</Text>
                      <Text style={s.studentRoll}>Roll: {student.rollNumber}</Text>
                    </View>
                    <View style={s.actions}>
                      <Pressable
                        style={[s.act, attendance[student.rollNumber] === 'P' && s.actSelected]}
                        onPress={() => setAttendance({...attendance, [student.rollNumber]: 'P'})}>
                        <Text style={[s.actText, attendance[student.rollNumber] === 'P' && s.actTextSelected]}>P</Text>
                      </Pressable>
                      <Pressable
                        style={[s.act, attendance[student.rollNumber] === 'A' && s.actSelected]}
                        onPress={() => setAttendance({...attendance, [student.rollNumber]: 'A'})}>
                        <Text style={[s.actText, attendance[student.rollNumber] === 'A' && s.actTextSelected]}>A</Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
                <Pressable style={s.submit} onPress={saveAttendance}><Text style={s.submitText}>Review &amp; Submit</Text></Pressable>
              </>
            )}
          </View>
        ) : (
          <View>
            <Text style={s.reviewTitle}>Attendance Submitted Successfully!</Text>
            <View style={s.summary}>
              <Text style={s.summaryItem}><Text style={s.summaryLabel}>Date: </Text>{new Date(date).toLocaleDateString()}</Text>
              <Text style={s.summaryItem}><Text style={s.summaryLabel}>Present: </Text>{Object.values(attendance).filter(v => v === 'P').length}</Text>
              <Text style={s.summaryItem}><Text style={s.summaryLabel}>Absent: </Text>{Object.values(attendance).filter(v => v === 'A').length}</Text>
              <Text style={s.summaryItem}><Text style={s.summaryLabel}>Total: </Text>{students.length}</Text>
            </View>
            <Pressable style={s.submit} onPress={() => router.replace('/attendance')}>
              <Text style={s.submitText}>Back to Dashboard</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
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
  dateRow: { flexDirection: 'row', marginBottom: space.md },
  dateLabel: { fontSize: 15, fontWeight: '600', color: colors.muted },
  dateValue: { fontSize: 15, fontWeight: '700', color: colors.ink },
  label: { fontSize: 16, fontWeight: '700', marginBottom: space.md },
  emptyState: { alignItems: 'center', padding: space.xxl, backgroundColor: '#fff', borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', borderStyle: 'dashed' },
  emptyText: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: space.md },
  emptySub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: space.md, backgroundColor: '#fff', marginBottom: space.xs, borderRadius: radius.md, borderWidth: 1, borderColor: '#eee' },
  rowPresent: { borderColor: colors.lime, borderWidth: 2 },
  rowAbsent: { borderColor: '#EF4444', borderWidth: 2 },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  studentRoll: { fontSize: 13, color: colors.muted, marginTop: space.xs },
  actions: { flexDirection: 'row', gap: space.sm },
  act: { width: 50, height: 50, borderRadius: radius.md, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  actSelected: { backgroundColor: colors.lime },
  actText: { fontSize: 18, fontWeight: '700', color: colors.muted },
  actTextSelected: { color: colors.ink },
  reviewTitle: { fontSize: 18, fontWeight: '800', color: colors.ink, marginBottom: space.md, textAlign: 'center' },
  summary: { backgroundColor: '#fff', padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee', marginBottom: space.lg },
  summaryItem: { flexDirection: 'row', marginBottom: space.sm, fontSize: 15 },
  summaryLabel: { fontWeight: '700', color: colors.muted },
  submit: { backgroundColor: colors.ink, padding: space.md, borderRadius: radius.pill, alignItems: 'center', marginTop: space.xl },
  submitText: { color: '#fff', fontWeight: '700' },
});
