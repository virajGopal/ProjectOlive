import React, { useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { AuthInput } from '@/components/auth-input';
import { OliveMascot } from '@/components/olive-mascot';
import { OliveTheme } from '@/constants/theme';
import { db, UserRole } from '@/services/database';

type AuthMode = 'login' | 'register';

export default function LoginScreen() {
  const [activeTab, setActiveTab] = useState<UserRole>('student');
  const [mode, setMode] = useState<AuthMode>('login');

  // Eye tracking offsets
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  // Loading and success state
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ title: string; subtitle: string } | null>(null);

  // Student Form State
  const [studentEnrollment, setStudentEnrollment] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentFullName, setStudentFullName] = useState('');
  const [studentRollNo, setStudentRollNo] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [studentSemester, setStudentSemester] = useState('');

  // Teacher Form State
  const [teacherId, setTeacherId] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherFullName, setTeacherFullName] = useState('');
  const [teacherDepartment, setTeacherDepartment] = useState('');

  // Parent Form State
  const [parentName, setParentName] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [childEnrollment, setChildEnrollment] = useState('');

  useEffect(() => {
    db.initDatabase();
  }, []);

  // Web Cursor / Pointer Eye-Tracking from olive-login/js/app.js
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handlePointerMove = (e: MouseEvent) => {
      if (isPasswordFocused) return;
      const card = document.getElementById('olive-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      let dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      let dy = (e.clientY - (r.top + 90)) / r.height;
      dx = Math.max(-1, Math.min(1, dx * 2)) * 11;
      dy = Math.max(-1, Math.min(1, dy * 2)) * 9;
      setPupilOffset({ x: dx, y: dy });
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isPasswordFocused]);

  const roleConfig = OliveTheme.roles[activeTab];

  const handleTabChange = (tab: UserRole) => {
    setActiveTab(tab);
    setErrorMessage(null);
    setSuccessInfo(null);
  };

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    setErrorMessage(null);
    setSuccessInfo(null);
  };

  const handleFocusField = (isPassword = false) => {
    setIsPasswordFocused(isPassword);
    if (!isPassword) {
      setPupilOffset({ x: 0, y: 7 }); // Look downward at inputs
    }
  };

  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleBlurField = () => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => {
      setIsPasswordFocused(false);
      setPupilOffset({ x: 0, y: 0 });
    }, 150);
  };

  // Student Authentication
  const handleStudentSubmit = async () => {
    setErrorMessage(null);
    if (mode === 'login') {
      if (!studentEnrollment.trim() || !studentPassword.trim()) {
        setErrorMessage('Enter your enrollment number and password.');
        return;
      }
      try {
        setLoading(true);
        await db.loginStudent(studentEnrollment, studentPassword);
        triggerSuccess('Student Dashboard');
      } catch (err: any) {
        setErrorMessage(err.message || 'Login failed. Please check credentials.');
      } finally {
        setLoading(false);
      }
    } else {
      if (
        !studentEnrollment.trim() ||
        !studentFullName.trim() ||
        !studentRollNo.trim() ||
        !studentPassword.trim() ||
        !studentClass.trim() ||
        !studentSemester.trim()
      ) {
        setErrorMessage('All registration fields are required.');
        return;
      }
      if (studentPassword.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      try {
        setLoading(true);
        await db.registerStudent({
          enrollmentNumber: studentEnrollment,
          fullName: studentFullName,
          rollNumber: studentRollNo,
          password: studentPassword,
          className: studentClass,
          semester: studentSemester,
        });
        triggerSuccess('Student Dashboard');
      } catch (err: any) {
        setErrorMessage(err.message || 'Registration failed.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Teacher Authentication
  const handleTeacherSubmit = async () => {
    setErrorMessage(null);
    if (mode === 'login') {
      if (!teacherId.trim() || !teacherPassword.trim()) {
        setErrorMessage('Enter your Teacher ID and password.');
        return;
      }
      try {
        setLoading(true);
        await db.loginTeacher(teacherId, teacherPassword);
        triggerSuccess('Teacher Dashboard');
      } catch (err: any) {
        setErrorMessage(err.message || 'Login failed. Please check credentials.');
      } finally {
        setLoading(false);
      }
    } else {
      if (
        !teacherFullName.trim() ||
        !teacherId.trim() ||
        !teacherPassword.trim() ||
        !teacherDepartment.trim()
      ) {
        setErrorMessage('All registration fields are required.');
        return;
      }
      if (teacherPassword.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      try {
        setLoading(true);
        await db.registerTeacher({
          fullName: teacherFullName,
          teacherId: teacherId,
          password: teacherPassword,
          department: teacherDepartment,
        });
        triggerSuccess('Teacher Dashboard');
      } catch (err: any) {
        setErrorMessage(err.message || 'Registration failed.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Parent Authentication
  const handleParentSubmit = async () => {
    setErrorMessage(null);
    if (mode === 'login') {
      if (!parentName.trim() || !parentPassword.trim()) {
        setErrorMessage('Enter your parent name and password.');
        return;
      }
      try {
        setLoading(true);
        await db.loginParent(parentName, parentPassword);
        triggerSuccess('Parent Dashboard');
      } catch (err: any) {
        setErrorMessage(err.message || 'Login failed. Please check credentials.');
      } finally {
        setLoading(false);
      }
    } else {
      if (!parentName.trim() || !parentPassword.trim() || !childEnrollment.trim()) {
        setErrorMessage('All registration fields are required.');
        return;
      }
      if (parentPassword.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      try {
        setLoading(true);
        await db.registerParent({
          fullName: parentName,
          password: parentPassword,
          childEnrollmentNumber: childEnrollment,
        });
        triggerSuccess('Parent Dashboard');
      } catch (err: any) {
        setErrorMessage(err.message || 'Registration failed.');
      } finally {
        setLoading(false);
      }
    }
  };

  const triggerSuccess = (destinationName: string) => {
    setSuccessInfo({
      title: 'You’re in!',
      subtitle: `Opening ${destinationName}…`,
    });
    setTimeout(() => {
      if (activeTab === 'student') router.replace('/student-dashboard');
      else if (activeTab === 'teacher') router.replace('/teacher-dashboard');
      else router.replace('/parent-dashboard');
    }, 700);
  };

  const handleFillDemo = () => {
    if (activeTab === 'student') {
      setStudentEnrollment('2100101');
      setStudentPassword('password123');
    } else if (activeTab === 'teacher') {
      setTeacherId('TCH-102');
      setTeacherPassword('password123');
    } else {
      setParentName('Robert Johnson');
      setParentPassword('password123');
    }
    setErrorMessage(null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: OliveTheme.page }]}>
      <KeyboardAvoidingView
        behavior="padding"
        enabled={Platform.OS === 'ios'}
        style={styles.keyboardView}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none">
          {/* Header Title from olive-login */}
          <View style={styles.topHeader}>
            <Text style={styles.appTitle}>OLIVE</Text>
            <Text style={styles.appSubtitle}>Choose your role to sign in</Text>
          </View>

          {/* Three Navigation Tabs */}
          <View style={styles.tabNavRow}>
            <Pressable
              onPress={() => handleTabChange('teacher')}
              style={[
                styles.tabNavButton,
                { backgroundColor: activeTab === 'teacher' ? OliveTheme.lime : '#E8E4CF' },
                activeTab === 'teacher' && styles.tabNavButtonActive,
              ]}>
              <Text
                style={[
                  styles.tabNavText,
                  activeTab === 'teacher' ? styles.tabNavTextActive : null,
                ]}>
                Teacher
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleTabChange('student')}
              style={[
                styles.tabNavButton,
                { backgroundColor: activeTab === 'student' ? OliveTheme.peri : '#E8E4CF' },
                activeTab === 'student' && styles.tabNavButtonActive,
              ]}>
              <Text
                style={[
                  styles.tabNavText,
                  activeTab === 'student' ? styles.tabNavTextActive : null,
                ]}>
                Student
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleTabChange('parent')}
              style={[
                styles.tabNavButton,
                { backgroundColor: activeTab === 'parent' ? '#F7F3DC' : '#E8E4CF' },
                activeTab === 'parent' && styles.tabNavButtonActive,
              ]}>
              <Text
                style={[
                  styles.tabNavText,
                  activeTab === 'parent' ? styles.tabNavTextActive : null,
                ]}>
                Parent
              </Text>
            </Pressable>
          </View>

          {/* The Exact Role Card from olive-login */}
          <View
            nativeID="olive-card"
            id="olive-card"
            style={[
              styles.card,
              { backgroundColor: roleConfig.bg },
              activeTab === 'parent' ? styles.parentCardBorder : null,
            ]}>
            {/* SVG Mascot Art with exact deco and eye tracking */}
            <View style={styles.artWrapper}>
              <OliveMascot
                role={activeTab}
                pupilX={pupilOffset.x}
                pupilY={pupilOffset.y}
                isPasswordFocused={isPasswordFocused}
              />
            </View>

            {/* Card Body */}
            <View style={styles.cardBody}>
              {/* Role Tag Badge */}
              <View style={styles.tagBadge}>
                <Text style={styles.tagBadgeText}>{roleConfig.tag}</Text>
              </View>

              {/* Title & Subtitle */}
              <Text style={styles.cardTitle}>{roleConfig.title}</Text>
              <Text style={styles.cardSub}>{roleConfig.sub}</Text>

              {/* Login / Register Segmented Switch */}
              <View style={styles.modeSwitchContainer}>
                <Pressable
                  onPress={() => handleModeChange('login')}
                  style={[
                    styles.modeSwitchButton,
                    mode === 'login' && styles.modeSwitchButtonActive,
                  ]}>
                  <Text
                    style={[
                      styles.modeSwitchText,
                      mode === 'login' && styles.modeSwitchTextActive,
                    ]}>
                    Sign In
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handleModeChange('register')}
                  style={[
                    styles.modeSwitchButton,
                    mode === 'register' && styles.modeSwitchButtonActive,
                  ]}>
                  <Text
                    style={[
                      styles.modeSwitchText,
                      mode === 'register' && styles.modeSwitchTextActive,
                    ]}>
                    Register
                  </Text>
                </Pressable>
              </View>

              {/* Error Message Alert */}
              {errorMessage ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorMessageText}>{errorMessage}</Text>
                </View>
              ) : null}

              {/* Role-Specific Forms with exact 56px field theme */}
              {activeTab === 'student' && (
                <View style={styles.formArea}>
                  {mode === 'login' ? (
                    <>
                      <AuthInput
                        value={studentEnrollment}
                        onChangeText={setStudentEnrollment}
                        placeholder={roleConfig.idPlaceholder}
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={studentPassword}
                        onChangeText={setStudentPassword}
                        placeholder="Password"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        isPassword
                        onFocus={() => handleFocusField(true)}
                        onBlur={handleBlurField}
                      />
                    </>
                  ) : (
                    <>
                      <AuthInput
                        value={studentEnrollment}
                        onChangeText={setStudentEnrollment}
                        placeholder="Enrollment Number (e.g. 2100101)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={studentFullName}
                        onChangeText={setStudentFullName}
                        placeholder="Full Name"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        autoCapitalize="words"
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={studentRollNo}
                        onChangeText={setStudentRollNo}
                        placeholder="Roll Number"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        keyboardType="numeric"
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={studentPassword}
                        onChangeText={setStudentPassword}
                        placeholder="Create Password (min. 6 chars)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        isPassword
                        onFocus={() => handleFocusField(true)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={studentClass}
                        onChangeText={setStudentClass}
                        placeholder="Class (Example: CO-5K)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        autoCapitalize="characters"
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={studentSemester}
                        onChangeText={setStudentSemester}
                        placeholder="Semester (e.g. 5th)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                    </>
                  )}

                  <Pressable
                    onPress={handleStudentSubmit}
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.mainButton,
                      pressed && styles.buttonPressed,
                      loading && styles.buttonDisabled,
                    ]}>
                    {loading ? (
                      <ActivityIndicator color={roleConfig.btnt} size="small" />
                    ) : (
                      <Text style={styles.mainButtonText}>
                        {mode === 'login' ? roleConfig.buttonLabel : 'Register as student'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}

              {activeTab === 'teacher' && (
                <View style={styles.formArea}>
                  {mode === 'login' ? (
                    <>
                      <AuthInput
                        value={teacherId}
                        onChangeText={setTeacherId}
                        placeholder={roleConfig.idPlaceholder}
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={teacherPassword}
                        onChangeText={setTeacherPassword}
                        placeholder="Password"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        isPassword
                        onFocus={() => handleFocusField(true)}
                        onBlur={handleBlurField}
                      />
                    </>
                  ) : (
                    <>
                      <AuthInput
                        value={teacherFullName}
                        onChangeText={setTeacherFullName}
                        placeholder="Full Name"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        autoCapitalize="words"
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={teacherId}
                        onChangeText={setTeacherId}
                        placeholder="Teacher ID (e.g. TCH-102)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={teacherPassword}
                        onChangeText={setTeacherPassword}
                        placeholder="Password (min. 6 chars)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        isPassword
                        onFocus={() => handleFocusField(true)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={teacherDepartment}
                        onChangeText={setTeacherDepartment}
                        placeholder="Department (e.g. Computer Science)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                    </>
                  )}

                  <Pressable
                    onPress={handleTeacherSubmit}
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.mainButton,
                      pressed && styles.buttonPressed,
                      loading && styles.buttonDisabled,
                    ]}>
                    {loading ? (
                      <ActivityIndicator color={roleConfig.btnt} size="small" />
                    ) : (
                      <Text style={styles.mainButtonText}>
                        {mode === 'login' ? roleConfig.buttonLabel : 'Register as teacher'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}

              {activeTab === 'parent' && (
                <View style={styles.formArea}>
                  {mode === 'login' ? (
                    <>
                      <AuthInput
                        value={parentName}
                        onChangeText={setParentName}
                        placeholder="Parent Name"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        autoCapitalize="words"
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={parentPassword}
                        onChangeText={setParentPassword}
                        placeholder="Password"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        isPassword
                        onFocus={() => handleFocusField(true)}
                        onBlur={handleBlurField}
                      />
                    </>
                  ) : (
                    <>
                      <AuthInput
                        value={parentName}
                        onChangeText={setParentName}
                        placeholder="Full Name"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        autoCapitalize="words"
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={parentPassword}
                        onChangeText={setParentPassword}
                        placeholder="Password (min. 6 chars)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        isPassword
                        onFocus={() => handleFocusField(true)}
                        onBlur={handleBlurField}
                      />
                      <AuthInput
                        value={childEnrollment}
                        onChangeText={setChildEnrollment}
                        placeholder="Child's Enrollment Number (e.g. 2100101)"
                        placeholderColor={roleConfig.ph}
                        fieldBg={roleConfig.field}
                        onFocus={() => handleFocusField(false)}
                        onBlur={handleBlurField}
                      />
                    </>
                  )}

                  <Pressable
                    onPress={handleParentSubmit}
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.mainButton,
                      pressed && styles.buttonPressed,
                      loading && styles.buttonDisabled,
                    ]}>
                    {loading ? (
                      <ActivityIndicator color={roleConfig.btnt} size="small" />
                    ) : (
                      <Text style={styles.mainButtonText}>
                        {mode === 'login' ? roleConfig.buttonLabel : 'Register as parent'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}

              {/* Bottom Switcher text */}
              <View style={styles.bottomHelpRow}>
                <Text style={styles.bottomHelpText}>
                  {mode === 'login' ? 'Need an account? ' : 'Already registered? '}
                </Text>
                <Pressable
                  onPress={() => handleModeChange(mode === 'login' ? 'register' : 'login')}>
                  <Text style={[styles.bottomHelpLink, { color: roleConfig.link }]}>
                    {mode === 'login' ? 'Register here' : 'Sign in here'}
                  </Text>
                </Pressable>
              </View>

              {/* Demo auto-fill convenience button */}
              {mode === 'login' && (
                <Pressable onPress={handleFillDemo} style={styles.demoFillPill}>
                  <Text style={styles.demoFillText}>
                    Fill demo credentials for {activeTab}
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Exact "You're in!" Success Overlay from olive-login */}
            {successInfo && (
              <View style={[styles.successOverlay, { backgroundColor: roleConfig.bg }]}>
                <Svg width={64} height={64} viewBox="0 0 64 64">
                  <Circle cx={32} cy={32} r={30} fill="#0A1238" />
                  <Path
                    d="M19 33l9 9 18-20"
                    stroke="#B2EC05"
                    strokeWidth={6}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Text style={styles.successTitle}>{successInfo.title}</Text>
                <Text style={styles.successSub}>{successInfo.subtitle}</Text>
              </View>
            )}
          </View>

          {/* Footer Caption matching olive-login */}
          <Text style={styles.captionText}>
            Olive’s eyes follow your cursor. Real credentials verified via database.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
  },
  keyboardView: {
    flex: 1,
    width: '100%',
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingTop: 24,
    paddingBottom: 40,
    alignItems: 'center',
    gap: 16,
  },
  topHeader: {
    alignItems: 'center',
    marginBottom: 4,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: OliveTheme.ink,
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 14,
    color: OliveTheme.muted,
    marginTop: 2,
    fontWeight: '500',
  },
  tabNavRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    maxWidth: 345,
    justifyContent: 'center',
    marginBottom: 4,
  },
  tabNavButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabNavButtonActive: {
    borderWidth: 2,
    borderColor: OliveTheme.ink,
    shadowColor: OliveTheme.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabNavText: {
    fontSize: 13,
    fontWeight: '600',
    color: OliveTheme.ink,
  },
  tabNavTextActive: {
    fontWeight: '800',
  },
  card: {
    width: '100%',
    maxWidth: 345,
    borderRadius: 38,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: 'rgba(10, 18, 56, 0.22)',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 8,
  },
  parentCardBorder: {
    borderWidth: 2,
    borderColor: '#E8E1C2',
  },
  artWrapper: {
    height: 215,
    width: '100%',
    position: 'relative',
  },
  cardBody: {
    paddingHorizontal: 26,
    paddingBottom: 26,
    width: '100%',
  },
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: OliveTheme.ink,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 10,
  },
  tagBadgeText: {
    color: '#F4F6FF',
    fontSize: 13,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 29,
    fontWeight: '800',
    color: OliveTheme.ink,
    lineHeight: 32,
    marginBottom: 6,
  },
  cardSub: {
    fontSize: 14,
    color: OliveTheme.ink,
    opacity: 0.85,
    marginBottom: 16,
    lineHeight: 19,
  },
  modeSwitchContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(10, 18, 56, 0.08)',
    borderRadius: 14,
    padding: 3,
    marginBottom: 14,
  },
  modeSwitchButton: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 11,
  },
  modeSwitchButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  modeSwitchText: {
    fontSize: 13,
    fontWeight: '600',
    color: OliveTheme.ink,
    opacity: 0.7,
  },
  modeSwitchTextActive: {
    fontWeight: '800',
    opacity: 1,
  },
  errorContainer: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1.5,
    borderColor: '#EF4444',
    borderRadius: 12,
    padding: 8,
    marginBottom: 10,
  },
  errorMessageText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#991B1B',
    textAlign: 'center',
  },
  formArea: {
    width: '100%',
  },
  mainButton: {
    height: 54,
    borderRadius: 18,
    backgroundColor: OliveTheme.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  mainButtonText: {
    color: '#F4F6FF',
    fontSize: 16.5,
    fontWeight: '700',
  },
  bottomHelpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  bottomHelpText: {
    fontSize: 13,
    color: OliveTheme.ink,
  },
  bottomHelpLink: {
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  demoFillPill: {
    marginTop: 12,
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(10, 18, 56, 0.07)',
    borderRadius: 10,
    alignItems: 'center',
  },
  demoFillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: OliveTheme.ink,
  },
  captionText: {
    fontSize: 13,
    color: OliveTheme.muted,
    maxWidth: 420,
    textAlign: 'center',
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99,
    padding: 24,
    gap: 12,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: OliveTheme.ink,
  },
  successSub: {
    fontSize: 15,
    fontWeight: '600',
    color: OliveTheme.ink,
    opacity: 0.85,
  },
});
