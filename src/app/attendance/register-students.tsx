import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, space, radius } from '@/components/teacher-home/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';

interface Student {
  id: string;
  fullName: string;
  rollNumber: string;
  enrollmentNumber: string;
  email?: string;
  phone?: string;
  parentName?: string;
}

export default function RegisterStudents() {
  const { catalogueId } = useLocalSearchParams<{ catalogueId: string }>();
  const [students, setStudents] = useState<Student[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState<Partial<Student>>({
    fullName: '',
    rollNumber: '',
    enrollmentNumber: '',
    email: '',
    phone: '',
    parentName: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    try {
      const key = `students_${catalogueId}`;
      const saved = await AsyncStorage.getItem(key);
      if (saved) {
        setStudents(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load students:', error);
    }
  }, [catalogueId]);

  useEffect(() => {
    if (catalogueId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadStudents();
    }
  }, [catalogueId, loadStudents]);

  const saveStudents = async (newStudents: Student[]) => {
    try {
      const key = `students_${catalogueId}`;
      await AsyncStorage.setItem(key, JSON.stringify(newStudents));
    } catch (error) {
      console.error('Failed to save students:', error);
    }
  };

  const importCSV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'text/csv' });
      if (result.canceled) return;

      const file = result.assets[0];
      // For this implementation, we will parse a simple CSV row: FullName,RollNumber,EnrollmentNumber
      const content = await (await fetch(file.uri)).text();
      const rows = content.split('\n').slice(1); // Skip header
      const newStudents: Student[] = [...students];

      rows.forEach(row => {
        const [fullName, rollNumber, enrollmentNumber] = row.split(',');
        if (fullName && rollNumber && enrollmentNumber) {
          newStudents.push({
            id: Date.now().toString() + Math.random(),
            fullName: fullName.trim(),
            rollNumber: rollNumber.trim(),
            enrollmentNumber: enrollmentNumber.trim(),
          });
        }
      });
      setStudents(newStudents);
      saveStudents(newStudents);
      Alert.alert('CSV Import', 'Successfully imported students from CSV.');
    } catch {
      Alert.alert('Error', 'Failed to import CSV');
    }
  };

  const validateForm = () => {
    if (!formData.fullName?.trim()) {
      Alert.alert('Validation Error', 'Student Full Name is required');
      return false;
    }
    if (!formData.rollNumber?.trim()) {
      Alert.alert('Validation Error', 'Roll Number is required');
      return false;
    }
    if (!formData.enrollmentNumber?.trim()) {
      Alert.alert('Validation Error', 'Enrollment Number is required');
      return false;
    }
    // Check for duplicates
    const existingRoll = students.find(s =>
      s.rollNumber === formData.rollNumber && s.id !== editingId
    );
    if (existingRoll) {
      Alert.alert('Validation Error', 'Roll Number already exists in this catalogue');
      return false;
    }
    const existingEnroll = students.find(s =>
      s.enrollmentNumber === formData.enrollmentNumber && s.id !== editingId
    );
    if (existingEnroll) {
      Alert.alert('Validation Error', 'Enrollment Number already exists in this catalogue');
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    let newStudents: Student[];
    if (editingId) {
      // Update existing student
      newStudents = students.map(s => s.id === editingId ? { ...s, ...formData } as Student : s);
    } else {
      // Add new student
      const newStudent: Student = {
        // eslint-disable-next-line react-hooks/purity
        id: Date.now().toString(),
        ...formData,
      } as Student;
      newStudents = [...students, newStudent];
    }

    setStudents(newStudents);
    saveStudents(newStudents);
    setModalVisible(false);
    resetForm();
  };

  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    setFormData({
      fullName: student.fullName,
      rollNumber: student.rollNumber,
      enrollmentNumber: student.enrollmentNumber,
      email: student.email || '',
      phone: student.phone || '',
      parentName: student.parentName || '',
    });
    setModalVisible(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Student', 'Are you sure you want to delete this student?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        const newStudents = students.filter(s => s.id !== id);
        setStudents(newStudents);
        saveStudents(newStudents);
      } },
    ]);
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      rollNumber: '',
      enrollmentNumber: '',
      email: '',
      phone: '',
      parentName: '',
    });
    setEditingId(null);
  };

  const openModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const goToTakeAttendance = () => {
    if (catalogueId) {
      router.push(`/attendance/take-attendance?catalogueId=${catalogueId}`);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.title}>Register Students</Text>
        <Text style={s.subtitle}>Add students to your class catalogue.</Text>

        <Pressable style={s.addBtn} onPress={openModal}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={s.addBtnText}>Add New Student</Text>
        </Pressable>

        <Pressable style={s.importBtn} onPress={importCSV}>
          <Ionicons name="cloud-upload-outline" size={20} color={colors.ink} />
          <Text style={s.importBtnText}>Import CSV</Text>
        </Pressable>

        <View style={s.list}>
          {students.length === 0 ? (
            <Text style={s.empty}>No students registered yet.</Text>
          ) : (
            students.map((student) => (
              <View key={student.id} style={s.studentCard}>
                <View style={s.studentInfo}>
                  <Text style={s.studentName}>{student.fullName}</Text>
                  <View style={s.detailRow}>
                    <Text style={s.detailLabel}>Roll: </Text>
                    <Text style={s.detailValue}>{student.rollNumber}</Text>
                  </View>
                  <View style={s.detailRow}>
                    <Text style={s.detailLabel}>Enrollment: </Text>
                    <Text style={s.detailValue}>{student.enrollmentNumber}</Text>
                  </View>
                </View>
                <View style={s.actionIcons}>
                  <Pressable onPress={() => handleEdit(student)} style={s.iconBtn}>
                    <Ionicons name="create-outline" size={20} color={colors.ink} />
                  </Pressable>
                  <Pressable onPress={() => handleDelete(student.id)} style={s.iconBtn}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        <Pressable style={s.submit} onPress={goToTakeAttendance}>
          <Text style={s.submitText}>Take Today&apos;s Attendance</Text>
        </Pressable>
      </ScrollView>

      {/* Add/Edit Student Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>{editingId ? 'Edit Student' : 'Add New Student'}</Text>
              <Pressable onPress={() => { setModalVisible(false); resetForm(); }} hitSlop={10}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={s.modalContent}>
              <View style={s.field}>
                <Text style={s.fieldLabel}>Student Full Name *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter full name"
                  value={formData.fullName || ''}
                  onChangeText={(val) => setFormData({ ...formData, fullName: val })}
                  autoCapitalize="words"
                />
              </View>

              <View style={s.field}>
                <Text style={s.fieldLabel}>Roll Number *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter roll number"
                  value={formData.rollNumber || ''}
                  onChangeText={(val) => setFormData({ ...formData, rollNumber: val })}
                />
              </View>

              <View style={s.field}>
                <Text style={s.fieldLabel}>Enrollment Number *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter enrollment number"
                  value={formData.enrollmentNumber || ''}
                  onChangeText={(val) => setFormData({ ...formData, enrollmentNumber: val })}
                />
              </View>

              <View style={s.field}>
                <Text style={s.fieldLabel}>Email Address</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter email (optional)"
                  value={formData.email || ''}
                  onChangeText={(val) => setFormData({ ...formData, email: val })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={s.field}>
                <Text style={s.fieldLabel}>Mobile Number</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter mobile (optional)"
                  value={formData.phone || ''}
                  onChangeText={(val) => setFormData({ ...formData, phone: val })}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={s.field}>
                <Text style={s.fieldLabel}>Parent/Guardian Name</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter parent name (optional)"
                  value={formData.parentName || ''}
                  onChangeText={(val) => setFormData({ ...formData, parentName: val })}
                  autoCapitalize="words"
                />
              </View>
            </ScrollView>

            <View style={s.modalActions}>
              <Pressable style={s.modalCancel} onPress={() => { setModalVisible(false); resetForm(); }}>
                <Text style={s.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={s.modalSave} onPress={handleSave}>
                <Text style={s.modalSaveText}>{editingId ? 'Update' : 'Save Student'}</Text>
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
  content: { padding: space.xl, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: 14, color: colors.muted, marginBottom: space.lg },
  addBtn: { flexDirection: 'row', backgroundColor: colors.ink, padding: space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: space.xs, marginBottom: space.sm },
  addBtnText: { color: '#fff', fontWeight: '700' },
  importBtn: { flexDirection: 'row', backgroundColor: '#fff', padding: space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: space.xs, marginBottom: space.lg, borderWidth: 1, borderColor: colors.ink },
  importBtnText: { color: colors.ink, fontWeight: '700' },
  list: { flex: 1, marginBottom: space.xl, gap: space.md },
  empty: { textAlign: 'center', color: colors.muted, fontStyle: 'italic', padding: space.xl },
  studentCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  detailRow: { flexDirection: 'row', marginTop: space.xs },
  detailLabel: { fontSize: 12, color: colors.muted },
  detailValue: { fontSize: 12, fontWeight: '600', color: colors.ink },
  actionIcons: { flexDirection: 'row', gap: space.md },
  iconBtn: { padding: space.xs },
  submit: { backgroundColor: colors.ink, padding: space.md, borderRadius: radius.pill, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: space.md },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.xl, padding: space.lg, maxHeight: '85%', ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6 } },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  modalContent: { gap: space.md, paddingRight: space.xs },
  field: { gap: space.xs },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.ink },
  input: { backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee', fontSize: 15 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.md, marginTop: space.lg, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: space.lg },
  modalCancel: { paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.ink },
  modalCancelText: { color: colors.ink, fontWeight: '700' },
  modalSave: { backgroundColor: colors.ink, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.pill },
  modalSaveText: { color: '#fff', fontWeight: '700' },
});
