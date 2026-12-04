/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export const OliveTheme = {
  page: '#FFFAE6', // Warm cream background
  ink: '#0A1238', // Deep brand ink
  muted: '#4B5278', // Subtitle text
  lime: '#B2EC05', // Teacher background
  peri: '#8A9CFF', // Student background
  cream: '#FFFAE6', // Parent background
  coral: '#F2705F',
  buttonText: '#F4F6FF',
  error: '#8C1D13',
  errorStudent: '#4A0D08',
  roles: {
    teacher: {
      bg: '#B2EC05',
      field: '#A2DB04',
      btn: '#0A1238',
      btnt: '#F4F6FF',
      ph: '#4C6B00',
      link: '#3E5A00',
      tag: 'Teacher',
      title: 'Ready to teach?',
      sub: 'Sign in to take attendance, check alerts and post notices.',
      idPlaceholder: 'Teacher ID or email',
      buttonLabel: 'as teacher',
    },
    student: {
      bg: '#8A9CFF',
      field: '#7B8EF5',
      btn: '#0A1238',
      btnt: '#F4F6FF',
      ph: '#1E2A6E',
      link: '#10195A',
      tag: 'Student',
      title: 'Let’s get learning!',
      sub: 'See your notices, deadlines and attendance in one place.',
      idPlaceholder: 'Enrollment number',
      buttonLabel: 'as student',
    },
    parent: {
      bg: '#FFFAE6',
      field: '#F1EBCF',
      btn: '#0A1238',
      btnt: '#F4F6FF',
      ph: '#5A5E7A',
      link: '#3E5A00',
      tag: 'Parent',
      title: 'Welcome back!',
      sub: 'Follow your child’s attendance, marks and submissions.',
      idPlaceholder: 'Registered mobile number',
      buttonLabel: 'as parent',
    },
  },
};


