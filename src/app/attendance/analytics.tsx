import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal } from 'react-native';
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

interface StudentAnalytics {
  student: Student;
  total: number;
  present: number;
  absent: number;
  percentage: number;
  streak: number;
  lastStatus: 'P' | 'A' | null;
}

export default function ClassAnalytics() {
  const { catalogueId } = useLocalSearchParams<{ catalogueId: string }>();
  const [analytics, setAnalytics] = useState<StudentAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'percentage' | 'name' | 'absent'>('percentage');
  const [filterStatus, setFilterStatus] = useState<'all' | 'low' | 'high'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const loadAnalytics = React.useCallback(async () => {
    try {
      // Load students
      const studentsKey = `students_${catalogueId}`;
      const studentsSaved = await AsyncStorage.getItem(studentsKey);
      if (studentsSaved) {
        const parsedStudents: Student[] = JSON.parse(studentsSaved);

        // Load all attendance records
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

        // Calculate analytics per student
        const studentAnalytics: StudentAnalytics[] = parsedStudents.map(student => {
          const studentRecords = allRecords.filter(r => r.studentId === student.id);
          studentRecords.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

          const total = studentRecords.length;
          const present = studentRecords.filter(r => r.status === 'P').length;
          const absent = studentRecords.filter(r => r.status === 'A').length;
          const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

          // Calculate current streak (consecutive present/absent from most recent)
          let streak = 0;
          let lastStatus: 'P' | 'A' | null = null;
          for (let i = studentRecords.length - 1; i >= 0; i--) {
            if (lastStatus === null) {
              lastStatus = studentRecords[i].status;
              streak = 1;
            } else if (studentRecords[i].status === lastStatus) {
              streak++;
            } else {
              break;
            }
          }

          return {
            student,
            total,
            present,
            absent,
            percentage,
            streak,
            lastStatus,
          };
        });

        setAnalytics(studentAnalytics);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  }, [catalogueId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAnalytics();
  }, [catalogueId, loadAnalytics]);

  const getFilteredAnalytics = () => {
    let result = [...analytics];

    // Apply filter
    if (filterStatus === 'low') {
      result = result.filter(a => a.percentage < 75);
    } else if (filterStatus === 'high') {
      result = result.filter(a => a.percentage >= 90);
    }

    // Apply sort
    result.sort((a, b) => {
      if (sortBy === 'percentage') {
        return b.percentage - a.percentage;
      } else if (sortBy === 'name') {
        return a.student.fullName.localeCompare(b.student.fullName);
      } else if (sortBy === 'absent') {
        return b.absent - a.absent;
      }
      return 0;
    });

    return result;
  };

  const filteredAnalytics = getFilteredAnalytics();

  // Class summary stats
  const classTotalSessions = analytics.reduce((sum, a) => sum + a.total, 0);
  const classTotalPresent = analytics.reduce((sum, a) => sum + a.present, 0);
  const classTotalAbsent = analytics.reduce((sum, a) => sum + a.absent, 0);
  const classAvgPercentage = analytics.length > 0
    ? Math.round(analytics.reduce((sum, a) => sum + a.percentage, 0) / analytics.length)
    : 0;
  const atRiskCount = analytics.filter(a => a.percentage < 75).length;
  const perfectCount = analytics.filter(a => a.percentage === 100 && a.total > 0).length;

  const formatNumber = (num: number) => num.toLocaleString();

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.loadingContainer}>
          <Text style={s.loadingText}>Loading analytics...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.ink} /></Pressable>
        <Text style={s.title}>Class Analytics</Text>
        <Pressable style={s.filterBtn} onPress={() => setShowFilters(true)}>
          <Ionicons name="funnel-outline" size={22} color={colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {/* Class Summary Cards */}
        <View style={s.summaryGrid}>
          <View style={[s.summaryCard, s.summaryTotal]}>
            <Ionicons name="people-outline" size={24} color={colors.ink} />
            <View>
              <Text style={s.summaryValue}>{analytics.length}</Text>
              <Text style={s.summaryLabel}>Total Students</Text>
            </View>
          </View>
          <View style={[s.summaryCard, s.summaryAvg]}>
            <Ionicons name="analytics-outline" size={24} color={colors.lime} />
            <View>
              <Text style={s.summaryValue}>{classAvgPercentage}%</Text>
              <Text style={s.summaryLabel}>Avg Attendance</Text>
            </View>
          </View>
          <View style={[s.summaryCard, s.summaryRisk]}>
            <Ionicons name="alert-circle-outline" size={24} color="#EF4444" />
            <View>
              <Text style={s.summaryValue}>{atRiskCount}</Text>
              <Text style={s.summaryLabel}>At Risk (&lt;75%)</Text>
            </View>
          </View>
          <View style={[s.summaryCard, s.summaryPerfect]}>
            <Ionicons name="trophy-outline" size={24} color="#F59E0B" />
            <View>
              <Text style={s.summaryValue}>{perfectCount}</Text>
              <Text style={s.summaryLabel}>Perfect (100%)</Text>
            </View>
          </View>
        </View>

        {/* Attendance Overview */}
        <View style={s.overviewCard}>
          <Text style={s.sectionTitle}>Class Attendance Overview</Text>
          <View style={s.overviewStats}>
            <View style={s.overviewItem}>
              <Text style={s.overviewValue}>{formatNumber(classTotalPresent)}</Text>
              <Text style={s.overviewLabel}>Total Present</Text>
            </View>
            <View style={s.overviewDivider} />
            <View style={s.overviewItem}>
              <Text style={s.overviewValue}>{formatNumber(classTotalAbsent)}</Text>
              <Text style={s.overviewLabel}>Total Absent</Text>
            </View>
            <View style={s.overviewDivider} />
            <View style={s.overviewItem}>
              <Text style={s.overviewValue}>{classTotalSessions}</Text>
              <Text style={s.overviewLabel}>Total Sessions</Text>
            </View>
          </View>
        </View>

        {/* Student List */}
        <View style={s.listHeader}>
          <Text style={s.sectionTitle}>Student Performance</Text>
          <View style={s.sortRow}>
            <Pressable style={[s.sortBtn, sortBy === 'percentage' && s.sortActive]} onPress={() => setSortBy('percentage')}>
              <Text style={[s.sortBtnText, sortBy === 'percentage' && s.sortBtnTextActive]}>Attendance %</Text>
            </Pressable>
            <Pressable style={[s.sortBtn, sortBy === 'name' && s.sortActive]} onPress={() => setSortBy('name')}>
              <Text style={[s.sortBtnText, sortBy === 'name' && s.sortBtnTextActive]}>Name</Text>
            </Pressable>
            <Pressable style={[s.sortBtn, sortBy === 'absent' && s.sortActive]} onPress={() => setSortBy('absent')}>
              <Text style={[s.sortBtnText, sortBy === 'absent' && s.sortBtnTextActive]}>Absences</Text>
            </Pressable>
          </View>
        </View>

        {filteredAnalytics.length === 0 ? (
          <View style={s.emptyState}>
            <Ionicons name="analytics-outline" size={48} color={colors.muted} />
            <Text style={s.emptyText}>No Students to Display</Text>
            <Text style={s.emptySub}>Add students and take attendance to see analytics.</Text>
          </View>
        ) : (
          <View style={s.analyticsList}>
            {filteredAnalytics.map((item, index) => (
              <Pressable
                key={item.student.id}
                style={s.analyticsCard}
                onPress={() => router.push(`/attendance/student-report?catalogueId=${catalogueId}&studentId=${item.student.id}`)}>
                <View style={s.rankContainer}>
                  <Text style={[
                    s.rank,
                    item.percentage >= 90 ? s.rankGold : item.percentage >= 75 ? s.rankSilver : s.rankBronze
                  ]}>
                    {index + 1}
                  </Text>
                </View>
                <View style={s.studentInfo}>
                  <Text style={s.studentName}>{item.student.fullName}</Text>
                  <View style={s.studentDetails}>
                    <Text style={s.detailText}>Roll: {item.student.rollNumber}</Text>
                    <Text style={s.detailText}>{item.total} sessions • {item.present}P / {item.absent}A</Text>
                  </View>
                </View>
                <View style={s.analyticsRight}>
                  <View style={[
                    s.percentageCircle,
                    item.percentage >= 90 ? s.percentGreen : item.percentage >= 75 ? s.percentYellow : s.percentRed
                  ]}>
                    <Text style={s.percentageText}>{item.percentage}%</Text>
                  </View>
                  <View style={s.streakContainer}>
                    {item.lastStatus !== null && (
                      <View style={[
                        s.streakBadge,
                        item.lastStatus === 'P' ? s.streakPresent : s.streakAbsent
                      ]}>
                        <Text style={[
                          s.streakText,
                          item.lastStatus === 'P' ? s.streakTextPresent : s.streakTextAbsent
                        ]}>
                          {item.streak} {item.lastStatus === 'P' ? '🔥' : '⚠️'}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.muted} />
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Export/Action Buttons */}
        <View style={s.actionsContainer}>
          <Pressable style={s.actionBtn}>
            <Ionicons name="download-outline" size={20} color={colors.ink} />
            <Text style={s.actionBtnText}>Export CSV</Text>
          </Pressable>
          <Pressable style={s.actionBtn}>
            <Ionicons name="share-outline" size={20} color={colors.ink} />
            <Text style={s.actionBtnText}>Share Report</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilters(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Filters & Sorting</Text>
              <Pressable onPress={() => setShowFilters(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>
            <View style={s.modalContent}>
              <Text style={s.modalSectionTitle}>Filter by Attendance</Text>
              <View style={s.filterOptions}>
                {['all', 'high', 'low'].map((opt) => (
                  <Pressable
                    key={opt}
                    style={[s.filterOption, filterStatus === opt && s.filterOptionActive]}
                    onPress={() => setFilterStatus(opt as 'all' | 'low' | 'high')}>
                    <Text style={[s.filterOptionText, filterStatus === opt && s.filterOptionTextActive]}>
                      {opt === 'all' ? 'All Students' : opt === 'high' ? 'High (≥90%)' : 'At Risk (&lt;75%)'}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={s.modalSectionTitle}>Sort By</Text>
              <View style={s.filterOptions}>
                {['percentage', 'name', 'absent'].map((opt) => (
                  <Pressable
                    key={opt}
                    style={[s.filterOption, sortBy === opt && s.filterOptionActive]}
                    onPress={() => setSortBy(opt as 'percentage' | 'name' | 'absent')}>
                    <Text style={[s.filterOptionText, sortBy === opt && s.filterOptionTextActive]}>
                      {opt === 'percentage' ? 'Attendance % (High to Low)' : opt === 'name' ? 'Name (A-Z)' : 'Absences (High to Low)'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={s.modalActions}>
              <Pressable style={s.modalSave} onPress={() => setShowFilters(false)}>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.md },
  title: { fontSize: 20, fontWeight: '800' },
  filterBtn: { padding: space.sm },
  content: { padding: space.xl },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginBottom: space.xl },
  summaryCard: { flex: 1, minWidth: '45%', backgroundColor: '#fff', padding: space.md, borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', flexDirection: 'row', alignItems: 'center', gap: space.md },
  summaryTotal: { borderColor: colors.ink },
  summaryAvg: { borderColor: colors.lime },
  summaryRisk: { borderColor: '#EF4444' },
  summaryPerfect: { borderColor: '#F59E0B' },
  summaryValue: { fontSize: 20, fontWeight: '800', color: colors.ink },
  summaryLabel: { fontSize: 11, color: colors.muted },
  overviewCard: { backgroundColor: '#fff', padding: space.lg, borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', marginBottom: space.xl },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: space.md },
  overviewStats: { flexDirection: 'row', justifyContent: 'space-around' },
  overviewItem: { alignItems: 'center' },
  overviewValue: { fontSize: 22, fontWeight: '800', color: colors.ink },
  overviewLabel: { fontSize: 12, color: colors.muted, marginTop: space.xs },
  overviewDivider: { width: 1, height: 40, backgroundColor: '#eee' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md, flexWrap: 'wrap', gap: space.sm },
  sortRow: { flexDirection: 'row', gap: space.xs },
  sortBtn: { paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.pill, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee' },
  sortActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  sortBtnText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  sortBtnTextActive: { color: '#fff' },
  emptyState: { alignItems: 'center', padding: space.xxl, backgroundColor: '#fff', borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', borderStyle: 'dashed' },
  emptyText: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: space.md },
  emptySub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  analyticsList: { gap: space.md },
  analyticsCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  rankContainer: { width: 36, alignItems: 'center', marginRight: space.md },
  rank: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rankGold: { backgroundColor: '#FEF3C7' },
  rankSilver: { backgroundColor: '#E5E7EB' },
  rankBronze: { backgroundColor: '#FDE68A' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  studentDetails: { flexDirection: 'row', gap: space.md, marginTop: space.xs },
  detailText: { fontSize: 11, color: colors.muted },
  analyticsRight: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  percentageCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  percentGreen: { backgroundColor: '#ECFDF5', borderWidth: 2, borderColor: colors.lime },
  percentYellow: { backgroundColor: '#FFFBEB', borderWidth: 2, borderColor: '#F59E0B' },
  percentRed: { backgroundColor: '#FEF2F2', borderWidth: 2, borderColor: '#EF4444' },
  percentageText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  streakContainer: { marginLeft: space.sm },
  streakBadge: { paddingHorizontal: space.sm, paddingVertical: space.xs, borderRadius: radius.pill },
  streakPresent: { backgroundColor: '#ECFDF5' },
  streakAbsent: { backgroundColor: '#FEF2F2' },
  streakText: { fontSize: 10, fontWeight: '700' },
  streakTextPresent: { color: colors.lime },
  streakTextAbsent: { color: '#EF4444' },
  actionsContainer: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs, backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  actionBtnText: { fontSize: 14, fontWeight: '700', color: colors.ink },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: space.md },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.xl, padding: space.lg, width: '100%', maxWidth: 380, ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6 } },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  modalContent: { gap: space.lg },
  modalSectionTitle: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: space.md },
  filterOptions: { gap: space.sm },
  filterOption: { padding: space.md, borderRadius: radius.lg, backgroundColor: '#fafafa', borderWidth: 1, borderColor: '#eee' },
  filterOptionActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterOptionText: { fontSize: 14, color: colors.ink },
  filterOptionTextActive: { color: '#fff' },
  modalActions: { marginTop: space.lg, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: '#eee' },
  modalSave: { backgroundColor: colors.ink, paddingVertical: space.md, borderRadius: radius.pill, alignItems: 'center' },
  modalSaveText: { color: '#fff', fontWeight: '700' },
});