import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db, TeacherUser } from '@/services/database';
import { colors, radius, shadow, space } from '@/components/teacher-home/theme';
import {
  defaultActivities,
  defaultNotices,
  defaultScanner,
  defaultStats,
} from '@/components/teacher-home/mockData';
import Header from '@/components/teacher-home/Header';
import StatCard from '@/components/teacher-home/StatCard';
import SectionHeader from '@/components/teacher-home/SectionHeader';
import NoticeCard from '@/components/teacher-home/NoticeCard';
import ScannerCard from '@/components/teacher-home/ScannerCard';
import ActivityItem from '@/components/teacher-home/ActivityItem';
import BottomNav from '@/components/teacher-home/BottomNav';

function getGreeting() {
  const h = new Date().getHours();
  return `${h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'}, Teacher!`;
}

export default function TeacherHomeScreen() {
  const [teacher, setTeacher] = useState<TeacherUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [modalContent, setModalContent] = useState<{ title: string; message: string } | null>(null);

  const { width } = useWindowDimensions();
  const pad = width < 360 ? space.lg : space.xl;

  useEffect(() => {
    async function loadSession() {
      const session = await db.getCurrentSession();
      if (!session || session.role !== 'teacher') {
        router.replace('/');
        return;
      }
      setTeacher(session as TeacherUser);
      setLoading(false);
    }
    loadSession();
  }, []);

  const handleLogout = async () => {
    await db.logout();
    router.replace('/');
  };

  const handleAction = (feature: string) => {
    setModalContent({
      title: feature,
      message: `${feature} is active for your department (${teacher?.department || 'Computer Science'}).`,
    });
  };

  const handleTabPress = (key: string) => {
    setActiveTab(key);
    if (key === 'Attendance') {
      router.push('/attendance');
    } else if (key === 'Profile') {
      setModalContent({
        title: 'Faculty Profile',
        message: `Name: ${teacher?.fullName}\nTeacher ID: ${teacher?.teacherId}\nDepartment: ${teacher?.department || 'General'}\nRole: Smart Classroom Analyser`,
      });
    } else if (key !== 'Home') {
      setModalContent({
        title: key,
        message: `${key} panel is connected to OLIVE Classroom Analyser.`,
      });
    }
  };

  if (loading || !teacher) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color={colors.lime} />
      </View>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.scrollView}
        contentContainerStyle={[
          s.content,
          { paddingHorizontal: pad, paddingBottom: 110 },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <Header
          greeting={getGreeting()}
          name={teacher.fullName}
          unread={3}
          onBellPress={() => handleAction('Notifications')}
          onLogoutPress={handleLogout}
        />

        {/* Quick statistics */}
        <View style={s.statsRow}>
          <StatCard
            icon="people-outline"
            label="Total Students"
            value={defaultStats.total}
            variant="light"
          />
          <StatCard
            icon="checkmark-circle-outline"
            label="Present Today"
            value={defaultStats.present}
            variant="lime"
          />
          <StatCard
            icon="close-circle-outline"
            label="Absent Today"
            value={defaultStats.absent}
            variant="dark"
          />
        </View>

        {/* Notice board (highlighted) */}
        <View style={s.board}>
          <SectionHeader
            title="Notice Board"
            actionLabel="View All"
            onActionPress={() => handleAction('All Notices')}
          />
          <View style={s.boardList}>
            {defaultNotices.map((n) => (
              <NoticeCard key={n.id} notice={n} />
            ))}
          </View>
        </View>

        {/* AI scanner overview */}
        <View style={s.block}>
          <ScannerCard
            active={defaultScanner.active}
            alerts={defaultScanner.alertsToday}
            onOpen={() => handleAction('Classroom AI Scanner')}
          />
        </View>

        {/* Recent activity */}
        <View style={s.block}>
          <SectionHeader title="Recent Activity" />
          <View style={s.activityCard}>
            {defaultActivities.map((a, i) => (
              <ActivityItem
                key={a.id}
                item={a}
                isLast={i === defaultActivities.length - 1}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Standalone Bottom Navigation Bar */}
      <BottomNav active={activeTab} onTabPress={handleTabPress} />

      {/* Feature / Profile Info Modal */}
      {modalContent && (
        <Modal
          transparent
          animationType="fade"
          visible={!!modalContent}
          onRequestClose={() => setModalContent(null)}>
          <View style={s.modalOverlay}>
            <View style={s.modalBox}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>{modalContent.title}</Text>
                <Pressable onPress={() => setModalContent(null)} hitSlop={8}>
                  <Ionicons name="close" size={24} color={colors.ink} />
                </Pressable>
              </View>
              <Text style={s.modalText}>{modalContent.message}</Text>

              {modalContent.title === 'Faculty Profile' && (
                <Pressable onPress={handleLogout} style={s.modalLogoutBtn}>
                  <Text style={s.modalLogoutText}>Sign Out of OLIVE</Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => setModalContent(null)}
                style={s.modalCloseBtn}>
                <Text style={s.modalCloseText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  content: {
    paddingTop: space.md,
    maxWidth: 580,
    width: '100%',
    alignSelf: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: space.md,
    marginTop: space.md,
  },
  board: {
    marginTop: space.xl,
    backgroundColor: colors.sage,
    borderRadius: radius.xl,
    padding: space.lg,
  },
  boardList: {
    gap: space.md,
  },
  block: {
    marginTop: space.xl,
  },
  activityCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.xs,
    ...shadow,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(14, 15, 12, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalBox: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: space.xl,
    ...shadow,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  modalText: {
    fontSize: 14.5,
    color: colors.muted,
    lineHeight: 22,
    marginBottom: space.lg,
  },
  modalLogoutBtn: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.pill,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: space.md,
  },
  modalLogoutText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
  modalCloseBtn: {
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
