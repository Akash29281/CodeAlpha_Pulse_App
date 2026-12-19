// Design tokens for the two looks: Aurora Glass (light) and Midnight Aurora (dark).

export const lightTheme = {
  mode: 'light',
  bgBase: '#F6F2FF',
  blobs: [
    { color: '#FFC6E1', x: 0.12, y: 0.06, r: 0.55 },
    { color: '#CBBEFF', x: 0.95, y: 0.3, r: 0.6 },
    { color: '#B8F0DF', x: 0.08, y: 0.66, r: 0.55 },
    { color: '#FFDDBE', x: 0.92, y: 0.96, r: 0.6 },
  ],
  blobOpacity: 1,
  text: '#2A2347',
  sub: '#5B5578',
  primary: '#6B4CE6',
  primary2: '#8A4FD8',
  onPrimary: '#FFFFFF',
  glass: 'rgba(255,255,255,0.55)',
  glassStrong: 'rgba(255,255,255,0.92)',
  glassBorder: 'rgba(255,255,255,0.85)',
  shadow: '#7864BE',
  track: 'rgba(123,92,240,0.14)',
  divider: 'rgba(123,92,240,0.12)',
  blurTint: 'light',
  ring: ['#FF8CC6', '#9B7BFF', '#5CD6C0'],
  bar: ['rgba(155,123,255,0.5)', 'rgba(255,140,198,0.32)'],
  barActive: ['#8A62F2', '#FF8CC6'],
  navBg: 'rgba(255,255,255,0.62)',
  navActive: 'rgba(123,92,240,0.14)',
  navActiveFg: '#4B2FC0',
  chipActiveBorder: '#6B4CE6',
  chipActiveFg: '#4B2FC0',
  danger: '#B3261E',
  dangerBg: 'rgba(179,38,30,0.12)',
  switchOff: 'rgba(91,85,120,0.35)',
  accent: {
    mint: { bg: 'rgba(110,214,184,0.35)', fg: '#0F5C46' },
    pink: { bg: 'rgba(255,140,198,0.3)', fg: '#A02B70' },
    violet: { bg: 'rgba(155,123,255,0.28)', fg: '#4B2FC0' },
    amber: { bg: 'rgba(255,200,140,0.5)', fg: '#8A4A00' },
  },
};

export const darkTheme = {
  mode: 'dark',
  bgBase: '#12102A',
  blobs: [
    { color: '#7C5CFF', x: 0.18, y: 0.0, r: 0.6, a: 0.6 },
    { color: '#2DD4BF', x: 1.0, y: 0.32, r: 0.6, a: 0.34 },
    { color: '#FF7AC6', x: 0.0, y: 0.78, r: 0.6, a: 0.3 },
  ],
  blobOpacity: 1,
  text: '#FFFFFF',
  sub: '#C4BFE6',
  primary: '#7C5CFF',
  primary2: '#B05BDB',
  onPrimary: '#FFFFFF',
  glass: 'rgba(255,255,255,0.08)',
  glassStrong: 'rgba(255,255,255,0.18)',
  glassBorder: 'rgba(255,255,255,0.16)',
  shadow: '#000000',
  track: 'rgba(255,255,255,0.1)',
  divider: 'rgba(255,255,255,0.1)',
  blurTint: 'dark',
  ring: ['#FF7AC6', '#A78BFF', '#2DD4BF'],
  bar: ['rgba(167,139,255,0.55)', 'rgba(255,122,198,0.3)'],
  barActive: ['#A78BFF', '#FF7AC6'],
  navBg: 'rgba(255,255,255,0.1)',
  navActive: 'rgba(167,139,255,0.25)',
  navActiveFg: '#E3DAFF',
  chipActiveBorder: '#A78BFF',
  chipActiveFg: '#E3DAFF',
  danger: '#FF9C94',
  dangerBg: 'rgba(255,156,148,0.16)',
  switchOff: 'rgba(255,255,255,0.25)',
  accent: {
    mint: { bg: 'rgba(45,212,191,0.2)', fg: '#5EEAD4' },
    pink: { bg: 'rgba(255,122,198,0.2)', fg: '#FF9AD5' },
    violet: { bg: 'rgba(167,139,255,0.22)', fg: '#C9B8FF' },
    amber: { bg: 'rgba(255,200,140,0.2)', fg: '#FFD29A' },
  },
};

// Workout types: icon, colour family, category (for History filters) and MET value
// (used to estimate calories when the user leaves the field empty).
export const WORKOUT_TYPES = [
  { key: 'Running', icon: 'route', accent: 'mint', category: 'Cardio', met: 9.8 },
  { key: 'Cycling', icon: 'bike', accent: 'violet', category: 'Cardio', met: 7.5 },
  { key: 'Strength', icon: 'dumbbell', accent: 'pink', category: 'Strength', met: 5.0 },
  { key: 'Yoga', icon: 'yoga', accent: 'mint', category: 'Yoga', met: 3.0 },
  { key: 'Swimming', icon: 'swim', accent: 'pink', category: 'Cardio', met: 8.0 },
  { key: 'Walking', icon: 'route', accent: 'amber', category: 'Cardio', met: 3.8 },
];

export const typeInfo = (key) =>
  WORKOUT_TYPES.find((t) => t.key === key) || WORKOUT_TYPES[0];

export const FONT = {
  500: 'PlusJakartaSans_500Medium',
  600: 'PlusJakartaSans_600SemiBold',
  700: 'PlusJakartaSans_700Bold',
  800: 'PlusJakartaSans_800ExtraBold',
};
