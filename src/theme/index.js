import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

export const Colors = {
  primary: '#7C4DFF',
  primaryLight: '#B47CFF',
  primaryDark: '#4A00C8',
  secondary: '#00E5FF',
  secondaryDark: '#00B2CC',
  accent: '#FF4081',
  background: '#0D0D0D',
  surface: '#1A1A2E',
  surfaceVariant: '#16213E',
  card: '#1E1E3A',
  cardBorder: '#2A2A4A',
  text: '#F0F0F0',
  textSecondary: '#A0A0B8',
  textMuted: '#606080',
  success: '#00C853',
  warning: '#FFD600',
  error: '#FF1744',
  divider: '#2A2A4A',
  overlay: 'rgba(0,0,0,0.6)',
  gradientStart: '#7C4DFF',
  gradientEnd: '#00E5FF',
  gradientDark: '#0D0D0D',
};

export const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.primary,
    secondary: Colors.secondary,
    background: Colors.background,
    surface: Colors.surface,
    surfaceVariant: Colors.surfaceVariant,
    onBackground: Colors.text,
    onSurface: Colors.text,
    onSurfaceVariant: Colors.textSecondary,
    outline: Colors.cardBorder,
    error: Colors.error,
  },
};

export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.primary,
    secondary: Colors.secondary,
    background: '#F5F5F5',
    surface: '#FFFFFF',
    onBackground: '#1A1A2E',
    onSurface: '#1A1A2E',
    error: Colors.error,
  },
};

export const Typography = {
  displayLarge: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  displayMedium: { fontSize: 26, fontWeight: '700', letterSpacing: -0.3 },
  headlineLarge: { fontSize: 22, fontWeight: '700' },
  headlineMedium: { fontSize: 18, fontWeight: '600' },
  titleLarge: { fontSize: 16, fontWeight: '600' },
  titleMedium: { fontSize: 14, fontWeight: '600' },
  bodyLarge: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  bodyMedium: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  bodySmall: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  labelLarge: { fontSize: 14, fontWeight: '500', letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, fontWeight: '500', letterSpacing: 0.5 },
  labelSmall: { fontSize: 11, fontWeight: '500', letterSpacing: 0.5 },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 999,
};

export const Shadows = {
  sm: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  lg: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
};
