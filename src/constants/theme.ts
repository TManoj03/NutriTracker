import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    background: '#F4F7FB',
    card: '#FFFFFF',
    backgroundElement: '#EBF1F8',
    backgroundSelected: '#DCE6F3',
    border: '#E1E8F2',
    primary: '#2563EB',
    primarySoft: '#DBEAFE',
    primaryText: '#FFFFFF',
    calories: '#F97316',
    caloriesSoft: '#FFEDD5',
    protein: '#E11D48',
    proteinSoft: '#FFE4E6',
    carbs: '#D97706',
    carbsSoft: '#FEF3C7',
    fat: '#7C3AED',
    fatSoft: '#EDE9FE',
    water: '#0284C7',
    waterSoft: '#E0F2FE',
    danger: '#DC2626',
    dangerSoft: '#FEE2E2',
    success: '#16A34A',
    successSoft: '#DCFCE7',
  },
  dark: {
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    background: '#0B1120',
    card: '#131C31',
    backgroundElement: '#1C2742',
    backgroundSelected: '#263457',
    border: '#23304F',
    primary: '#3B82F6',
    primarySoft: '#1E3A8A',
    primaryText: '#FFFFFF',
    calories: '#FB923C',
    caloriesSoft: '#431407',
    protein: '#FB7185',
    proteinSoft: '#4C0519',
    carbs: '#FBBF24',
    carbsSoft: '#451A03',
    fat: '#A78BFA',
    fatSoft: '#2E1065',
    water: '#38BDF8',
    waterSoft: '#082F49',
    danger: '#F87171',
    dangerSoft: '#450A0A',
    success: '#4ADE80',
    successSoft: '#052E16',
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];
export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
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
  six: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
  full: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 60, android: 72 }) ?? 0;
export const MaxContentWidth = 800;
