import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors, space, radius } from '@/components/teacher-home/theme';
import BottomNav from '@/components/teacher-home/BottomNav';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Catalogue {
  id: string;
  className: string;
  department: string;
  year: string;
  division: string;
  academicYear: string;
  subject?: string;
  teacherName: string;
}

export default function AttendanceDashboard() {
  const [catalogues, setCatalogues] = useState<Catalogue[]>([]);
  const [activeTab, setActiveTab] = useState('Attendance');
  const [showCataloguePicker, setShowCataloguePicker] = useState(false);
  const [showActionsPicker, setShowActionsPicker] = useState(false);
  const [selectedCatalogue, setSelectedCatalogue] = useState<Catalogue | null>(null);

  const loadCatalogues = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem('catalogues');
      if (saved) {
        setCatalogues(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load catalogues:', error);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCatalogues();
  }, [loadCatalogues]);

  const stats = [
    { label: 'Total Classes', value: String(catalogues.length || 0) },
    { label: 'Total Students', value: '450' },
    { label: 'Present Today', value: '412' },
    { label: 'Absent Today', value: '38' },
  ];

  const handleCatalogueAction = (action: 'register' | 'attendance' | 'history' | 'analytics') => {
    if (!selectedCatalogue) return;
    setShowActionsPicker(false);
    const routes: Record<string, string> = {
      register: `/attendance/register-students?catalogueId=${selectedCatalogue.id}`,
      attendance: `/attendance/take-attendance?catalogueId=${selectedCatalogue.id}`,
      history: `/attendance/history?catalogueId=${selectedCatalogue.id}`,
      analytics: `/attendance/analytics?catalogueId=${selectedCatalogue.id}`,
    };
    router.push(routes[action] as any);
  };

  const openActions = (catalogue: Catalogue) => {
    setSelectedCatalogue(catalogue);
    setShowActionsPicker(true);
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.title}>Attendance</Text>
        <Text style={s.subtitle}>Manage your classroom attendance.</Text>

        <View style={s.statsGrid}>
          {stats.map((item, i) => (
            <View key={i} style={s.statCard}>
              <Text style={s.statValue}>{item.value}</Text>
              <Text style={s.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={s.actions}>
          <Pressable style={[s.btn, s.btnPrimary]} onPress={() => router.push('/attendance/create-catalogue')}>
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={s.btnTextPrimary}>Create Catalogue</Text>
          </Pressable>
          <Pressable style={[s.btn, s.btnSecondary]} onPress={() => {
            if (catalogues.length === 0) {
              Alert.alert('No Catalogues', 'Create a class catalogue first.');
            } else {
              setShowCataloguePicker(true);
            }
          }}>
            <Ionicons name="checkbox-outline" size={20} color={colors.ink} />
            <Text style={s.btnTextSecondary}>Take Today&apos;s Attendance</Text>
          </Pressable>
        </View>

        <Text style={s.sectionTitle}>MY CLASS CATALOGUES</Text>
        {catalogues.length === 0 ? (
          <View style={s.emptyState}>
            <Text style={s.emptyText}>No Class Catalogue Yet</Text>
            <Text style={s.emptySub}>Create your first class catalogue to start managing student attendance.</Text>
          </View>
        ) : (
          <View style={s.catalogueList}>
            {catalogues.map((catalogue) => (
              <Pressable
                key={catalogue.id}
                style={s.catalogueCard}
                onPress={() => openActions(catalogue)}>
                <View style={s.catalogueInfo}>
                  <Text style={s.catalogueName}>{catalogue.className}</Text>
                  <Text style={s.catalogueDetail}>{catalogue.department} · {catalogue.year} · {catalogue.division}</Text>
                  <Text style={s.catalogueDetail}>{catalogue.subject || 'General'} · {catalogue.academicYear}</Text>
                </View>
                <Ionicons name="ellipsis-horizontal" size={24} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Catalogue Picker Modal for Take Attendance */}
      <Modal
        visible={showCataloguePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCataloguePicker(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Select Class Catalogue</Text>
              <Pressable onPress={() => setShowCataloguePicker(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>
            <View style={s.modalContent}>
              {catalogues.map((catalogue) => (
                <Pressable
                  key={catalogue.id}
                  style={s.pickerItem}
                  onPress={() => {
                    setShowCataloguePicker(false);
                    router.push(`/attendance/take-attendance?catalogueId=${catalogue.id}`);
                  }}>
                  <View style={s.pickerInfo}>
                    <Text style={s.pickerName}>{catalogue.className}</Text>
                    <Text style={s.pickerDetail}>{catalogue.department} · {catalogue.year} · {catalogue.division}</Text>
                    <Text style={s.pickerDetail}>{catalogue.subject || 'General'} · {catalogue.academicYear}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Actions Picker Modal */}
      <Modal
        visible={showActionsPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowActionsPicker(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>
                {selectedCatalogue ? `${selectedCatalogue.className} - Actions` : 'Catalogue Actions'}
              </Text>
              <Pressable onPress={() => setShowActionsPicker(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>
            <View style={s.modalContent}>
              <Pressable style={s.actionItem} onPress={() => handleCatalogueAction('register')}>
                <Ionicons name="people-outline" size={20} color={colors.ink} />
                <Text style={s.actionItemText}>Register Students</Text>
              </Pressable>
              <Pressable style={s.actionItem} onPress={() => handleCatalogueAction('attendance')}>
                <Ionicons name="checkbox-outline" size={20} color={colors.lime} />
                <Text style={s.actionItemText}>Take Attendance</Text>
              </Pressable>
              <Pressable style={s.actionItem} onPress={() => handleCatalogueAction('history')}>
                <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
                <Text style={s.actionItemText}>Attendance History</Text>
              </Pressable>
              <Pressable style={s.actionItem} onPress={() => handleCatalogueAction('analytics')}>
                <Ionicons name="analytics-outline" size={20} color="#F59E0B" />
                <Text style={s.actionItemText}>Class Analytics</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <BottomNav active={activeTab} onTabPress={(key) => key === 'Home' ? router.replace('/teacher-dashboard') : setActiveTab(key)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.xl, paddingBottom: 120 },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: 14, color: colors.muted, marginBottom: space.lg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginBottom: space.xl },
  statCard: { width: '46%', backgroundColor: colors.card, padding: space.md, borderRadius: radius.lg, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.ink },
  statLabel: { fontSize: 12, color: colors.muted },
  actions: { gap: space.sm, marginBottom: space.xl },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: space.md, borderRadius: radius.pill, gap: space.xs },
  btnPrimary: { backgroundColor: colors.ink },
  btnTextPrimary: { color: '#fff', fontWeight: '700' },
  btnSecondary: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.ink },
  btnTextSecondary: { color: colors.ink, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: space.md },
  emptyState: { alignItems: 'center', padding: space.xxl, backgroundColor: '#fff', borderRadius: radius.xl, borderWidth: 1, borderColor: '#eee', borderStyle: 'dashed' },
  emptyText: { fontSize: 16, fontWeight: '600', color: colors.ink },
  emptySub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  catalogueList: { gap: space.md },
  catalogueCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  catalogueInfo: { flex: 1 },
  catalogueName: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: space.xs },
  catalogueDetail: { fontSize: 13, color: colors.muted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: space.md },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.xl, padding: space.lg, maxHeight: '70%', ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6 } },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  modalContent: { gap: space.md, maxHeight: 300 },
  pickerItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  pickerInfo: { flex: 1 },
  pickerName: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: space.xs },
  pickerDetail: { fontSize: 13, color: colors.muted },
  actionGroup: { marginBottom: space.lg },
  actionGroupTitle: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: space.sm },
  actionItem: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg, backgroundColor: '#fafafa', borderWidth: 1, borderColor: '#eee' },
  actionItemText: { fontSize: 15, fontWeight: '600', color: colors.ink },
});