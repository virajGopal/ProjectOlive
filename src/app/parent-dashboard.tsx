import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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
import { db, ParentUser } from '@/services/database';
import { OliveMascot } from '@/components/olive-mascot';

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home' },
  { key: 'Activity', label: 'Childs Activity', icon: 'pulse' },
  { key: 'Profile', label: 'Profile', icon: 'person' },
];

export default function ParentDashboard() {
  const [parent, setParent] = useState<ParentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [modalContent, setModalContent] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    async function loadSession() {
      const session = await db.getCurrentSession();
      if (!session || session.role !== 'parent') {
        router.replace('/');
        return;
      }
      setParent(session as ParentUser);
      setLoading(false);
    }
    loadSession();
  }, []);

  const handleLogout = async () => {
    await db.logout();
    router.replace('/');
  };

  const handleTabPress = (key: string) => {
    setActiveTab(key);
    if (key === 'Profile') {
      setModalContent({
        title: 'Guardian Profile',
        message: `Name: ${parent?.fullName}\nChild Enrollment: ${parent?.childEnrollmentNumber}\nRole: Parent / Guardian\nNotifications: Active`,
      });
    } else if (key === 'Activity') {
      setModalContent({
        title: "Child's Recent Activity",
        message: `• Arrived at Smart Classroom (08:45 AM)\n• Participated in Mathematics Quiz (92%)\n• AI Focus Analysis: Optimal engagement`,
      });
    }
  };

  if (loading || !parent) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: OliveTheme.page }]}>
        <ActivityIndicator size="large" color={OliveTheme.lime} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: OliveTheme.page }]}>
      <ScrollView style={{ flex: 1, width: '100%' }} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>OLIVE</Text>
            <Text style={styles.appTagline}>Parent Portal</Text>
          </View>
          <Pressable onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        </View>

        {/* Mascot Banner Card */}
        <View style={styles.greetingCard}>
          <View style={styles.artContainer}>
            <OliveMascot role="parent" />
          </View>
          <View style={styles.greetingInfo}>
            <View style={styles.tagBadge}>
              <Text style={styles.tagBadgeText}>Parent</Text>
            </View>
            <Text style={styles.welcomeTitle}>Welcome back,</Text>
            <Text style={styles.parentName}>{parent.fullName}</Text>
            <Text style={styles.childEnr}>Child ENR: {parent.childEnrollmentNumber}</Text>
          </View>
        </View>

        {/* Parent & Child Profile Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Guardian & Student Information</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Parent Name</Text>
              <Text style={styles.gridValue}>{parent.fullName}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Child&apos;s Enrollment</Text>
              <Text style={styles.gridValue}>{parent.childEnrollmentNumber}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Alerts Subscription</Text>
              <Text style={styles.gridValue}>Active (SMS & App)</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Monitoring Status</Text>
              <Text style={styles.gridValue}>Connected</Text>
            </View>
          </View>
        </View>

        {/* Child's Classroom Performance Insights */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Child&apos;s Smart Classroom Report</Text>
          <View style={styles.metricRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricNumber}>95%</Text>
              <Text style={styles.metricLabel}>Attendance</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricNumber}>High</Text>
              <Text style={styles.metricLabel}>Focus Score</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricNumber}>Good</Text>
              <Text style={styles.metricLabel}>Conduct</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <View style={styles.navBar}>
        {TABS.map((t) => {
          const on = t.key === activeTab;
          const iconName = on ? (t.icon as any) : (`${t.icon}-outline` as any);
          return (
            <Pressable
              key={t.key}
              style={styles.navItem}
              onPress={() => handleTabPress(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}>
              <View style={[styles.navIconWrap, on && styles.navIconWrapOn]}>
                <Ionicons name={iconName} size={20} color={on ? OliveTheme.lime : OliveTheme.muted} />
              </View>
              <Text style={[styles.navLabel, on && styles.navLabelOn]} numberOfLines={1}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Info Modal */}
      {modalContent && (
        <Modal
          transparent
          animationType="fade"
          visible={!!modalContent}
          onRequestClose={() => setModalContent(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{modalContent.title}</Text>
                <Pressable onPress={() => setModalContent(null)} hitSlop={8}>
                  <Ionicons name="close" size={24} color={OliveTheme.ink} />
                </Pressable>
              </View>
              <Text style={styles.modalText}>{modalContent.message}</Text>

              {modalContent.title === 'Guardian Profile' && (
                <Pressable onPress={handleLogout} style={styles.modalLogoutBtn}>
                  <Text style={styles.modalLogoutText}>Sign Out of OLIVE</Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => setModalContent(null)}
                style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: OliveTheme.ink,
    letterSpacing: 0.5,
  },
  appTagline: {
    fontSize: 13,
    fontWeight: '600',
    color: OliveTheme.muted,
  },
  logoutButton: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    backgroundColor: OliveTheme.ink,
    borderRadius: 99,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F4F6FF',
  },
  greetingCard: {
    backgroundColor: '#F1EBCF',
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#E2DCBC',
    shadowColor: 'rgba(10, 18, 56, 0.16)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 4,
  },
  artContainer: {
    height: 180,
    overflow: 'hidden',
  },
  greetingInfo: {
    padding: 20,
    paddingTop: 4,
  },
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: OliveTheme.ink,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    marginBottom: 6,
  },
  tagBadgeText: {
    color: '#F4F6FF',
    fontSize: 11,
    fontWeight: '700',
  },
  welcomeTitle: {
    fontSize: 13,
    color: OliveTheme.ink,
    opacity: 0.85,
    fontWeight: '600',
  },
  parentName: {
    fontSize: 22,
    fontWeight: '800',
    color: OliveTheme.ink,
    marginBottom: 2,
  },
  childEnr: {
    fontSize: 13,
    fontWeight: '700',
    color: OliveTheme.ink,
    opacity: 0.8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E8E4CF',
    shadowColor: 'rgba(10, 18, 56, 0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: OliveTheme.ink,
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#F8F6EB',
    padding: 12,
    borderRadius: 14,
  },
  gridLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: OliveTheme.muted,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  gridValue: {
    fontSize: 15,
    fontWeight: '800',
    color: OliveTheme.ink,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#F8F6EB',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: OliveTheme.ink,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: OliveTheme.muted,
    textAlign: 'center',
  },
  navBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingBottom: 15,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E8E4CF',
    shadowColor: 'rgba(10, 18, 56, 0.08)',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  navIconWrap: {
    width: 44,
    height: 30,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconWrapOn: {
    backgroundColor: OliveTheme.ink,
  },
  navLabel: {
    fontSize: 11,
    color: OliveTheme.muted,
    fontWeight: '500',
  },
  navLabelOn: {
    color: OliveTheme.ink,
    fontWeight: '700',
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
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: OliveTheme.ink,
  },
  modalText: {
    fontSize: 14,
    color: OliveTheme.muted,
    lineHeight: 22,
    marginBottom: 20,
  },
  modalLogoutBtn: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 99,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalLogoutText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
  modalCloseBtn: {
    backgroundColor: OliveTheme.ink,
    borderRadius: 99,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
