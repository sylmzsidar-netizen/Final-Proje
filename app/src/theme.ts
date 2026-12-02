/**
 * Artır design tokens — lacivert/teal/amber; mor/krem klişe yok.
 */

export const colors = {
  canvas: '#EEF1F4',
  soft: '#F7F8FA',
  white: '#FFFFFF',
  ink: '#1C2430',
  muted: '#5A6570',
  mutedSoft: '#7A8490',
  line: '#D0D5DB',
  live: '#0D7A6F',
  liveBg: '#D8EFEB',
  bid: '#B8860B',
  bidBg: '#F5ECD3',
  ending: '#C45C26',
  endingBg: '#F8E6DC',
  danger: '#A33B2B',
  dangerBg: '#F6E4E1',
  focus: '#1C2430',
  overlay: 'rgba(28, 36, 48, 0.45)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const touch = {
  min: 48,
  icon: 40,
};

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
};

export const elevation = {
  none: {
    shadowColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  card: {
    shadowColor: '#1C2430',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
};

export const motion = {
  short: 200,
  medium: 300,
  long: 450,
};

export const typography = {
  display: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  title: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 22,
    lineHeight: 28,
    color: colors.ink,
  },
  headline: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  },
  body: {
    fontFamily: 'SourceSans3_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  bodyStrong: {
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  label: {
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
    color: colors.muted,
    textTransform: 'uppercase' as const,
  },
  caption: {
    fontFamily: 'SourceSans3_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  tab: {
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
};
