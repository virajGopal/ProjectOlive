import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OliveTheme } from '@/constants/theme';
import { db, StudentUser } from '@/services/database';

export default function StudentDashboard() {
  const [student, setStudent] = useState<StudentUser | null>(null);

  useEffect(() => {
    async function loadSession() {
      const session = await db.getCurrentSession();
      if (!session || session.role !== 'student') {
        router.replace('/');
        return;
      }
      setStudent(session as StudentUser);
    }
    loadSession();
  }, []);

  const handleLogout = async () => {
    await db.logout();
    router.replace('/');
  };

  const notices = [
    { id: '1', title: 'Calculus Quiz', subject: 'Mathematics', teacher: 'Dr. Sarah Mitchell', deadline: 'Today', days: 0, status: 'Due Soon' },
    { id: '2', title: 'Project Prototype', subject: 'AI Basics', teacher: 'Prof. Miller', deadline: 'Dec 05', days: 2, status: 'Pending' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {student?.fullName.split(' ')[0]}!</Text>
            <Text style={styles.subGreeting}>Welcome back to OLIVE.</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable style={styles.iconButton}>
              <Ionicons name="notifications-outline" size={22} color={OliveTheme.ink} />
            </Pressable>
            <Pressable onPress={handleLogout} style={styles.logoutButton}>
              <Text style={styles.logoutText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>

        {/* Attendance Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Attendance Overview</Text>
          <View style={styles.attendanceRow}>
            <View style={styles.attendanceItem}>
              <Text style={styles.attValue}>94%</Text>
              <Text style={styles.attLabel}>Overall</Text>
            </View>
            <View style={styles.attendanceItem}>
              <Text style={styles.attValue}>48</Text>
              <Text style={styles.attLabel}>Present</Text>
            </View>
            <View style={styles.attendanceItem}>
              <Text style={styles.attValue}>3</Text>
              <Text style={styles.attLabel}>Absent</Text>
            </View>
          </View>
        </View>

        {/* Notice Board */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Notice Board</Text>
          <Pressable><Text style={styles.viewAll}>View All</Text></Pressable>
        </View>

        {notices.map((n) => (
          <View key={n.id} style={styles.noticeCard}>
            <View style={styles.noticeTop}>
              <Text style={styles.noticeTitle}>{n.title}</Text>
              <View style={[styles.badge, { backgroundColor: n.status === 'Due Soon' ? '#FEE2E2' : '#EFF6FF' }]}>
                <Text style={[styles.badgeText, { color: n.status === 'Due Soon' ? '#991B1B' : '#1E40AF' }]}>{n.status}</Text>
              </View>
            </View>
            <Text style={styles.noticeMeta}>{n.subject} • {n.teacher}</Text>
            <Text style={styles.noticeDeadline}>Deadline: {n.deadline} ({n.days} days left)</Text>
          </View>
        ))}

        {/* Recent Updates */}
        <Text style={styles.sectionTitle}>Recent Updates</Text>
        <View style={styles.updateItem}>
          <Ionicons name="chatbubbles-outline" size={20} color={OliveTheme.ink} />
          <Text style={styles.updateText}>New message in Data Structures chat.</Text>
        </View>
      </ScrollView>

      {/* Bottom Nav */}
      <View style={styles.navBar}>
        {['Home', 'Attendance', 'Chatroom', 'Profile'].map((item, i) => (
          <Pressable key={item} style={styles.navItem}>
            <Ionicons name={i === 0 ? 'home' : i === 1 ? 'checkbox-outline' : i === 2 ? 'chatbubbles-outline' : 'person-outline'} size={24} color={i === 0 ? OliveTheme.ink : OliveTheme.muted} />
            <Text style={[styles.navText, { color: i === 0 ? OliveTheme.ink : OliveTheme.muted }]}>{item}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F9FA' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  greeting: { fontSize: 24, fontWeight: '800', color: OliveTheme.ink },
  subGreeting: { fontSize: 14, color: OliveTheme.muted },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconButton: { padding: 5 },
  logoutButton: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: OliveTheme.ink,
    borderRadius: 99,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F4F6FF',
  },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 15, color: OliveTheme.ink },
  attendanceRow: { flexDirection: 'row', justifyContent: 'space-around' },
  attendanceItem: { alignItems: 'center' },
  attValue: { fontSize: 20, fontWeight: '800', color: OliveTheme.ink },
  attLabel: { fontSize: 12, color: OliveTheme.muted },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 15, color: OliveTheme.ink },
  viewAll: { fontSize: 14, color: OliveTheme.peri, fontWeight: '600' },
  noticeCard: { backgroundColor: '#fff', padding: 15, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#F0F0F0' },
  noticeTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  noticeTitle: { fontSize: 15, fontWeight: '700' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  noticeMeta: { fontSize: 13, color: OliveTheme.muted },
  noticeDeadline: { fontSize: 12, color: OliveTheme.ink, marginTop: 5, fontWeight: '600' },
  updateItem: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', padding: 15, borderRadius: 16 },
  updateText: { fontSize: 14 },
  navBar: { flexDirection: 'row', position: 'absolute', bottom: 0, width: '100%', backgroundColor: '#fff', paddingVertical: 15, borderTopWidth: 1, borderColor: '#eee' },
  navItem: { flex: 1, alignItems: 'center' },
  navText: { fontSize: 10, marginTop: 4 },
});
