// Minimal dark theme — neutral base, soft indigo accent

export const colors = {
  bg: '#09090B',
  bgCard: '#18181B',
  bgSheet: '#18181B',
  bgBadge: '#27272A',

  divider: 'rgba(255,255,255,0.06)',
  border: 'rgba(255,255,255,0.08)',

  violet: '#A5B4FC',
  violetDim: '#818CF8',
  amber: '#FBBF24',
  teal: '#5EEAD4',
  rose: '#FB7185',
  sky: '#93C5FD',

  textPrimary: '#FAFAFA',
  textSecondary: '#D4D4D8',
  textMuted: '#71717A',

  scoreHigh: '#4ADE80',
  scoreMid: '#FACC15',
  scoreLow: '#F87171',
};

export const typography = {
  displayFamily: 'System',
  monoFamily: 'System',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
};

export const CATEGORY_META = {
  'Meteor Shower': { color: colors.sky, emoji: '☄️', short: 'Meteor' },
  Conjunction: { color: colors.teal, emoji: '🪐', short: 'Conjunction' },
  Eclipse: { color: colors.rose, emoji: '🌑', short: 'Eclipse' },
  'Moon Phase': { color: colors.amber, emoji: '🌕', short: 'Moon' },
  Planet: { color: colors.violet, emoji: '✨', short: 'Planet' },
} as const;

export type EventCategory = keyof typeof CATEGORY_META;
