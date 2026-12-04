export interface TeacherNotice {
  id: string;
  title: string;
  subject: string;
  deadline: string;
  daysLeft: number;
  submitted: boolean;
}

export interface Activity {
  id: string;
  type: 'attendance' | 'message' | 'submission';
  title: string;
  subtitle: string;
  time: string;
}

export const defaultStats = { total: 42, present: 38, absent: 4 };

export const defaultNotices: TeacherNotice[] = [
  { id: '1', title: 'Algebra Worksheet 5', subject: 'Mathematics', deadline: '02 Dec 2026', daysLeft: 3, submitted: false },
  { id: '2', title: 'Photosynthesis Lab Report', subject: 'Science', deadline: '05 Dec 2026', daysLeft: 6, submitted: false },
  { id: '3', title: 'Essay: My Hometown', subject: 'English', deadline: '28 Nov 2026', daysLeft: 0, submitted: true },
];

export const defaultScanner = { active: true, alertsToday: 5 };

export const defaultActivities: Activity[] = [
  { id: 'a1', type: 'attendance', title: 'Attendance updated', subtitle: 'Class 8-A marked · 38 present', time: '9:05 AM' },
  { id: 'a2', type: 'message', title: 'New message from Aarav', subtitle: '“Ma’am, can I get an extension?”', time: '8:40 AM' },
  { id: 'a3', type: 'submission', title: 'Assignment submitted', subtitle: 'Diya Patel · Essay: My Hometown', time: 'Yesterday' },
];
