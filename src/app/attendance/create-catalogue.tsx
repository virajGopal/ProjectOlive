import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, space, radius } from '@/components/teacher-home/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CreateCatalogue() {
  const [formData, setFormData] = useState({
    className: '',
    department: '',
    year: '',
    division: '',
    academicYear: '',
    subject: '',
    teacherName: '',
  });

  const handleSubmit = async () => {
    if (!formData.className || !formData.department) {
      Alert.alert('Validation Error', 'Please fill in Class Name and Department');
      return;
    }

    const newCatalogue = {
      id: Date.now().toString(),
      ...formData,
    };

    try {
      const saved = await AsyncStorage.getItem('catalogues');
      const catalogues = saved ? JSON.parse(saved) : [];
      const updated = [...catalogues, newCatalogue];
      await AsyncStorage.setItem('catalogues', JSON.stringify(updated));
      router.replace('/attendance');
    } catch {
      Alert.alert('Error', 'Failed to save catalogue');
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}>
        <Pressable onPress={() => router.back()} style={s.back}>
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </Pressable>
        <Text style={s.title}>Create Class Catalogue</Text>

        <View style={s.section}>
          <Text style={s.label}>CLASS INFORMATION</Text>
          <TextInput style={s.input} placeholder="Class Name" value={formData.className} onChangeText={(val) => setFormData({ ...formData, className: val })} />
          <TextInput style={s.input} placeholder="Department" value={formData.department} onChangeText={(val) => setFormData({ ...formData, department: val })} />
          <TextInput style={s.input} placeholder="Year / Semester" value={formData.year} onChangeText={(val) => setFormData({ ...formData, year: val })} />
          <TextInput style={s.input} placeholder="Division / Section" value={formData.division} onChangeText={(val) => setFormData({ ...formData, division: val })} />
          <TextInput style={s.input} placeholder="Academic Year" value={formData.academicYear} onChangeText={(val) => setFormData({ ...formData, academicYear: val })} />
          <TextInput style={s.input} placeholder="Subject Name (optional)" value={formData.subject} onChangeText={(val) => setFormData({ ...formData, subject: val })} />
          <TextInput style={s.input} placeholder="Teacher Name" value={formData.teacherName} onChangeText={(val) => setFormData({ ...formData, teacherName: val })} />
        </View>

        <Pressable style={s.submit} onPress={handleSubmit}>
          <Text style={s.submitText}>Create Catalogue</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.xl, paddingBottom: 40 },
  back: { marginBottom: space.md },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink, marginBottom: space.lg },
  section: { gap: space.md, marginBottom: space.xl },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: space.xs },
  input: { backgroundColor: '#fff', padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: '#eee' },
  submit: { backgroundColor: colors.ink, padding: space.md, borderRadius: radius.pill, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
});
