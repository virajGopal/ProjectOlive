import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'student' | 'teacher' | 'parent';

export interface StudentUser {
  role: 'student';
  enrollmentNumber: string;
  fullName: string;
  rollNumber: string;
  password: string;
  className: string;
  semester: string;
  createdAt: string;
}

export interface TeacherUser {
  role: 'teacher';
  fullName: string;
  teacherId: string;
  password: string;
  department: string;
  createdAt: string;
}

export interface ParentUser {
  role: 'parent';
  fullName: string;
  password: string;
  childEnrollmentNumber: string;
  createdAt: string;
}

export type AuthUser = StudentUser | TeacherUser | ParentUser;

const STORAGE_KEYS = {
  STUDENTS: '@olive_users_students',
  TEACHERS: '@olive_users_teachers',
  PARENTS: '@olive_users_parents',
  CURRENT_SESSION: '@olive_current_session',
  INITIALIZED: '@olive_db_initialized_v1',
};

// Seed default users for immediate testing if empty
const DEFAULT_STUDENTS: StudentUser[] = [
  {
    role: 'student',
    enrollmentNumber: '2100101',
    fullName: 'Alex Johnson',
    rollNumber: '15',
    password: 'password123',
    className: 'CO-5K',
    semester: '5th',
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_TEACHERS: TeacherUser[] = [
  {
    role: 'teacher',
    fullName: 'Dr. Sarah Mitchell',
    teacherId: 'TCH-102',
    password: 'password123',
    department: 'Computer Science & AI',
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_PARENTS: ParentUser[] = [
  {
    role: 'parent',
    fullName: 'Robert Johnson',
    password: 'password123',
    childEnrollmentNumber: '2100101',
    createdAt: new Date().toISOString(),
  },
];

class DatabaseService {
  private initialized = false;

  async initDatabase(): Promise<void> {
    if (this.initialized) return;
    try {
      const isInit = await AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED);
      if (!isInit) {
        // Save default seed data if no records exist
        const existingStudents = await AsyncStorage.getItem(STORAGE_KEYS.STUDENTS);
        if (!existingStudents) {
          await AsyncStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(DEFAULT_STUDENTS));
        }

        const existingTeachers = await AsyncStorage.getItem(STORAGE_KEYS.TEACHERS);
        if (!existingTeachers) {
          await AsyncStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(DEFAULT_TEACHERS));
        }

        const existingParents = await AsyncStorage.getItem(STORAGE_KEYS.PARENTS);
        if (!existingParents) {
          await AsyncStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(DEFAULT_PARENTS));
        }

        await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      }
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  }

  // --- Student Operations ---
  async getStudents(): Promise<StudentUser[]> {
    await this.initDatabase();
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.STUDENTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async registerStudent(params: Omit<StudentUser, 'role' | 'createdAt'>): Promise<StudentUser> {
    await this.initDatabase();
    const students = await this.getStudents();
    
    // Check if enrollment number is already registered
    const exists = students.some(
      (s) => s.enrollmentNumber.trim().toLowerCase() === params.enrollmentNumber.trim().toLowerCase()
    );
    if (exists) {
      throw new Error(`Enrollment Number "${params.enrollmentNumber}" is already registered.`);
    }

    const newStudent: StudentUser = {
      ...params,
      enrollmentNumber: params.enrollmentNumber.trim(),
      fullName: params.fullName.trim(),
      rollNumber: params.rollNumber.trim(),
      className: params.className.trim(),
      semester: params.semester.trim(),
      role: 'student',
      createdAt: new Date().toISOString(),
    };

    students.push(newStudent);
    await AsyncStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    await this.setCurrentSession(newStudent);
    return newStudent;
  }

  async loginStudent(enrollmentNumber: string, password: string): Promise<StudentUser> {
    await this.initDatabase();
    const students = await this.getStudents();
    const student = students.find(
      (s) => s.enrollmentNumber.trim().toLowerCase() === enrollmentNumber.trim().toLowerCase()
    );

    if (!student) {
      throw new Error('Enrollment number not found.');
    }
    if (student.password !== password) {
      throw new Error('Invalid password. Please check your credentials.');
    }

    await this.setCurrentSession(student);
    return student;
  }

  // --- Teacher Operations ---
  async getTeachers(): Promise<TeacherUser[]> {
    await this.initDatabase();
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TEACHERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async registerTeacher(params: Omit<TeacherUser, 'role' | 'createdAt'>): Promise<TeacherUser> {
    await this.initDatabase();
    const teachers = await this.getTeachers();

    const exists = teachers.some(
      (t) => t.teacherId.trim().toLowerCase() === params.teacherId.trim().toLowerCase()
    );
    if (exists) {
      throw new Error(`Teacher ID "${params.teacherId}" is already registered.`);
    }

    const newTeacher: TeacherUser = {
      ...params,
      fullName: params.fullName.trim(),
      teacherId: params.teacherId.trim(),
      department: params.department.trim(),
      role: 'teacher',
      createdAt: new Date().toISOString(),
    };

    teachers.push(newTeacher);
    await AsyncStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(teachers));
    await this.setCurrentSession(newTeacher);
    return newTeacher;
  }

  async loginTeacher(teacherId: string, password: string): Promise<TeacherUser> {
    await this.initDatabase();
    const teachers = await this.getTeachers();
    const teacher = teachers.find(
      (t) => t.teacherId.trim().toLowerCase() === teacherId.trim().toLowerCase()
    );

    if (!teacher) {
      throw new Error('Teacher ID not found.');
    }
    if (teacher.password !== password) {
      throw new Error('Invalid password. Please check your credentials.');
    }

    await this.setCurrentSession(teacher);
    return teacher;
  }

  // --- Parent Operations ---
  async getParents(): Promise<ParentUser[]> {
    await this.initDatabase();
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PARENTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async registerParent(params: Omit<ParentUser, 'role' | 'createdAt'>): Promise<ParentUser> {
    await this.initDatabase();
    const parents = await this.getParents();

    const exists = parents.some(
      (p) =>
        p.fullName.trim().toLowerCase() === params.fullName.trim().toLowerCase() &&
        p.childEnrollmentNumber.trim().toLowerCase() === params.childEnrollmentNumber.trim().toLowerCase()
    );
    if (exists) {
      throw new Error(`An account for ${params.fullName} with this child enrollment already exists.`);
    }

    const newParent: ParentUser = {
      ...params,
      fullName: params.fullName.trim(),
      childEnrollmentNumber: params.childEnrollmentNumber.trim(),
      role: 'parent',
      createdAt: new Date().toISOString(),
    };

    parents.push(newParent);
    await AsyncStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(parents));
    await this.setCurrentSession(newParent);
    return newParent;
  }

  async loginParent(parentName: string, password: string): Promise<ParentUser> {
    await this.initDatabase();
    const parents = await this.getParents();
    const parent = parents.find(
      (p) => p.fullName.trim().toLowerCase() === parentName.trim().toLowerCase()
    );

    if (!parent) {
      throw new Error('Parent name not found. Please register or check spelling.');
    }
    if (parent.password !== password) {
      throw new Error('Invalid password. Please check your credentials.');
    }

    await this.setCurrentSession(parent);
    return parent;
  }

  // --- Session Management ---
  async setCurrentSession(user: AuthUser): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to set current session:', error);
    }
  }

  async getCurrentSession(): Promise<AuthUser | null> {
    await this.initDatabase();
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  }
}

export const db = new DatabaseService();
