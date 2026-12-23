import { useColorScheme } from 'react-native';

/**
 * Odivon ProHair design tokens. The palette comes from the logo: navy `#0F1829` and purple `#9779FF`.
 * Colours are flat (no gradients, blur or drop shadows), so Android and iOS look the same.
 */
const light = {
  dark: false,
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F4F3F8',
  border: '#E6E4EE',
  borderStrong: '#C9C6D6',
  text: '#0F1829',
  textMuted: '#5A6275',
  textSubtle: '#6F778A',
  /** Actions and selection. A deeper step of the logo purple, so white text on it stays readable. */
  primary: '#6A45E8',
  primarySoft: '#EFEBFF',
  onPrimary: '#FFFFFF',
  success: '#0B7A55',
  successSoft: '#E3F5ED',
  warning: '#9A5B00',
  warningSoft: '#FDF0D9',
  danger: '#C81E4A',
  dangerSoft: '#FDE8ED',
  info: '#0B6BA8',
  infoSoft: '#E3F1FB',
  /** The navy panel behind the most important thing on a screen. */
  feature: '#0F1829',
};

const dark: typeof light = {
  dark: true,
  background: '#0A101C',
  surface: '#141D2F',
  surfaceMuted: '#172135',
  border: '#243049',
  borderStrong: '#42506D',
  text: '#F3F4F8',
  textMuted: '#A6AEC0',
  textSubtle: '#8791A6',
  primary: '#9779FF',
  primarySoft: '#262050',
  onPrimary: '#0F1829',
  success: '#4FD1A1',
  successSoft: '#12332D',
  warning: '#F5B74A',
  warningSoft: '#382B14',
  danger: '#FF8AA3',
  dangerSoft: '#3B1A28',
  info: '#6CBDF2',
  infoSoft: '#132F47',
  feature: '#18233A',
};

/** Fixed colours for content that sits on navy (`feature`, the welcome screen) in both themes. */
export const brand = {
  navy: '#0F1829',
  purple: '#9779FF',
  onNavy: '#FFFFFF',
  onNavyMuted: '#B4BCCD',
  navyLine: '#2C3954',
} as const;

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;
