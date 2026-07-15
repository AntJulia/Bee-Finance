// Bee Finance design tokens
// Palette: beeswax cream, honey amber, hive-brown ink, and three "cottage garden"
// accents (moss, clover, lavender) standing in for income / expense / investing.

export const colors = {
  // Grounds
  cream: '#FDF2D7', // beeswax parchment — page background
  creamDeep: '#F9E3B0', // deeper cream for pressed / secondary surface
  surface: '#FFFCF4', // card surface, warm white
  surfaceAlt: '#FFF7E3', // hero + panel surface

  // Honey — primary brand
  honey: '#F2A020',
  honeyDeep: '#A0670F',
  honeyPale: '#FBDD8E',
  honeyLine: '#F0CE85', // hairline / wax-cell borders

  // Ink
  ink: '#4A3520', // primary text, warm hive-brown
  inkSoft: '#8A6F4E', // secondary text
  inkFaint: '#B29D77', // placeholders

  // Meadow (income / positive / active)
  meadow: '#6C8F55',
  meadowDeep: '#3F5C31',
  meadowPale: '#DCE9CB',

  // Clover (expense / negative)
  clover: '#C97B84',
  cloverDeep: '#8A4A56',
  cloverPale: '#F4DEE2',

  // Lavender (investment)
  lavender: '#8C7FBE',
  lavenderDeep: '#5B5088',
  lavenderPale: '#E6E2F3',

  // Sky (income accent)
  sky: '#5D8FAE',
  skyDeep: '#3E6E8C',
  skyPale: '#DCE9EF',

  // Plum (investment accent — a garden plum blossom)
  plum: '#8C5A78',
  plumDeep: '#5E3A50',
  plumPale: '#EEDDE7',

  // Soft honey wash for active / selected card states
  honeyTint: '#FCE7B8',
} as const

export const category = {
  income: { fg: colors.skyDeep, bg: colors.skyPale, icon: '🌼' },
  expense: { fg: colors.cloverDeep, bg: colors.cloverPale, icon: '🍂' },
  investment: { fg: colors.plum, bg: colors.plumPale, icon: '🐝' },
  recurring: { fg: colors.honeyDeep, bg: colors.honeyPale, icon: '🏡' },
  net: { fg: colors.meadowDeep, bg: colors.meadowPale, icon: '🍯' },
  available: { fg: colors.lavenderDeep, bg: colors.lavenderPale, icon: '🧺' },
  balance: { fg: colors.honeyDeep, bg: colors.honeyPale, icon: '🍯' },
} as const

export const font = {
  display: 'Fredoka_600SemiBold',
  displayBold: 'Fredoka_700Bold',
  displayMedium: 'Fredoka_500Medium',
  body: 'Nunito_400Regular',
  bodySemibold: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyBlack: 'Nunito_900Black',
} as const

export const radii = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
  // asymmetric "hand-poured honey" corner — used sparingly on hero CTAs
  honeyTL: 6,
  honeyBR: 6,
} as const

export const fontsToLoad = {
  Fredoka_500Medium: '@expo-google-fonts/fredoka',
  Fredoka_600SemiBold: '@expo-google-fonts/fredoka',
  Fredoka_700Bold: '@expo-google-fonts/fredoka',
  Nunito_400Regular: '@expo-google-fonts/nunito',
  Nunito_600SemiBold: '@expo-google-fonts/nunito',
  Nunito_700Bold: '@expo-google-fonts/nunito',
  Nunito_900Black: '@expo-google-fonts/nunito',
} as const
