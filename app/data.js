export const GROUPS = {
  A: ['Mexico', 'South Korea', 'Czech Republic', 'South Africa'],
  B: ['Canada', 'Switzerland', 'Qatar', 'Bosnia and Herzegovina'],
  C: ['Brazil', 'Morocco', 'Scotland', 'Haiti'],
  D: ['United States', 'Turkey', 'Australia', 'Paraguay'],
  E: ['Germany', 'Ecuador', 'Ivory Coast', 'Curaçao'],
  F: ['Netherlands', 'Japan', 'Tunisia', 'Sweden'],
  G: ['Belgium', 'Egypt', 'Iran', 'New Zealand'],
  H: ['Spain', 'Uruguay', 'Saudi Arabia', 'Cape Verde'],
  I: ['France', 'Senegal', 'Norway', 'Iraq'],
  J: ['Argentina', 'Austria', 'Algeria', 'Jordan'],
  K: ['Portugal', 'Colombia', 'DR Congo', 'Uzbekistan'],
  L: ['England', 'Croatia', 'Ghana', 'Panama'],
}

export const FLAGS = {
  'Mexico': '\u{1F1F2}\u{1F1FD}',
  'South Korea': '\u{1F1F0}\u{1F1F7}',
  'Czech Republic': '\u{1F1E8}\u{1F1FF}',
  'South Africa': '\u{1F1FF}\u{1F1E6}',
  'Canada': '\u{1F1E8}\u{1F1E6}',
  'Switzerland': '\u{1F1E8}\u{1F1ED}',
  'Qatar': '\u{1F1F6}\u{1F1E6}',
  'Bosnia and Herzegovina': '\u{1F1E7}\u{1F1E6}',
  'Brazil': '\u{1F1E7}\u{1F1F7}',
  'Morocco': '\u{1F1F2}\u{1F1E6}',
  'Scotland': '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}',
  'Haiti': '\u{1F1ED}\u{1F1F9}',
  'United States': '\u{1F1FA}\u{1F1F8}',
  'Turkey': '\u{1F1F9}\u{1F1F7}',
  'Australia': '\u{1F1E6}\u{1F1FA}',
  'Paraguay': '\u{1F1F5}\u{1F1FE}',
  'Germany': '\u{1F1E9}\u{1F1EA}',
  'Ecuador': '\u{1F1EA}\u{1F1E8}',
  'Ivory Coast': '\u{1F1E8}\u{1F1EE}',
  'Curaçao': '\u{1F1E8}\u{1F1FC}',
  'Netherlands': '\u{1F1F3}\u{1F1F1}',
  'Japan': '\u{1F1EF}\u{1F1F5}',
  'Tunisia': '\u{1F1F9}\u{1F1F3}',
  'Sweden': '\u{1F1F8}\u{1F1EA}',
  'Belgium': '\u{1F1E7}\u{1F1EA}',
  'Egypt': '\u{1F1EA}\u{1F1EC}',
  'Iran': '\u{1F1EE}\u{1F1F7}',
  'New Zealand': '\u{1F1F3}\u{1F1FF}',
  'Spain': '\u{1F1EA}\u{1F1F8}',
  'Uruguay': '\u{1F1FA}\u{1F1FE}',
  'Saudi Arabia': '\u{1F1F8}\u{1F1E6}',
  'Cape Verde': '\u{1F1E8}\u{1F1FB}',
  'France': '\u{1F1EB}\u{1F1F7}',
  'Senegal': '\u{1F1F8}\u{1F1F3}',
  'Norway': '\u{1F1F3}\u{1F1F4}',
  'Iraq': '\u{1F1EE}\u{1F1F6}',
  'Argentina': '\u{1F1E6}\u{1F1F7}',
  'Austria': '\u{1F1E6}\u{1F1F9}',
  'Algeria': '\u{1F1E9}\u{1F1FF}',
  'Jordan': '\u{1F1EF}\u{1F1F4}',
  'Portugal': '\u{1F1F5}\u{1F1F9}',
  'Colombia': '\u{1F1E8}\u{1F1F4}',
  'DR Congo': '\u{1F1E8}\u{1F1E9}',
  'Uzbekistan': '\u{1F1FA}\u{1F1FF}',
  'England': '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}',
  'Croatia': '\u{1F1ED}\u{1F1F7}',
  'Ghana': '\u{1F1EC}\u{1F1ED}',
  'Panama': '\u{1F1F5}\u{1F1E6}',
}

// FIFA Third-Place Bracket Slot Assignment
// Each slot maps to the group winner it faces in the R32
// A third-place team cannot face their own group winner
export const THIRD_PLACE_SLOTS = {
  1: { match: 74, facesGroupWinner: 'E' },  // faces E1
  2: { match: 77, facesGroupWinner: 'I' },  // faces I1
  3: { match: 79, facesGroupWinner: 'A' },  // faces A1
  4: { match: 80, facesGroupWinner: 'L' },  // faces L1
  5: { match: 81, facesGroupWinner: 'D' },  // faces D1
  6: { match: 82, facesGroupWinner: 'G' },  // faces G1
  7: { match: 85, facesGroupWinner: 'B' },  // faces B1
  8: { match: 87, facesGroupWinner: 'K' },  // faces K1
}

// Approximate FIFA Rankings (June 2026)
export const FIFA_RANKINGS = {
  'Argentina': 1, 'France': 2, 'Spain': 3, 'England': 4, 'Brazil': 5,
  'Belgium': 6, 'Netherlands': 7, 'Portugal': 8, 'Colombia': 9, 'Germany': 10,
  'Uruguay': 11, 'Croatia': 12, 'Japan': 13, 'Mexico': 14, 'United States': 15,
  'Ecuador': 16, 'Turkey': 17, 'South Korea': 18, 'Switzerland': 19, 'Iran': 20,
  'Austria': 21, 'Senegal': 22, 'Morocco': 23, 'Serbia': 24, 'Denmark': 25,
  'Australia': 26, 'Algeria': 27, 'Norway': 28, 'Egypt': 29, 'Sweden': 30,
  'Czech Republic': 31, 'Canada': 32, 'Saudi Arabia': 33, 'Tunisia': 34, 'Ghana': 35,
  'Scotland': 36, 'DR Congo': 37, 'South Africa': 38, 'Ivory Coast': 39, 'Panama': 40,
  'Uzbekistan': 41, 'Qatar': 42, 'Paraguay': 43, 'Iraq': 44, 'Jordan': 45,
  'Bosnia and Herzegovina': 46, 'Cape Verde': 47, 'New Zealand': 48, 'Haiti': 49, 'Curaçao': 50,
}

// Round of 32 bracket structure
// "3rd_N" means the Nth third-place slot (assigned by FIFA rules based on qualifying groups)
export const R32_MATCHES = [
  { id: 73, a: 'A2', b: 'B2', label: 'Match 73' },
  { id: 74, a: 'E1', b: '3rd_1', label: 'Match 74' },
  { id: 75, a: 'F1', b: 'C2', label: 'Match 75' },
  { id: 76, a: 'C1', b: 'F2', label: 'Match 76' },
  { id: 77, a: 'I1', b: '3rd_2', label: 'Match 77' },
  { id: 78, a: 'E2', b: 'I2', label: 'Match 78' },
  { id: 79, a: 'A1', b: '3rd_3', label: 'Match 79' },
  { id: 80, a: 'L1', b: '3rd_4', label: 'Match 80' },
  { id: 81, a: 'D1', b: '3rd_5', label: 'Match 81' },
  { id: 82, a: 'G1', b: '3rd_6', label: 'Match 82' },
  { id: 83, a: 'K2', b: 'L2', label: 'Match 83' },
  { id: 84, a: 'H1', b: 'J2', label: 'Match 84' },
  { id: 85, a: 'B1', b: '3rd_7', label: 'Match 85' },
  { id: 86, a: 'J1', b: 'H2', label: 'Match 86' },
  { id: 87, a: 'K1', b: '3rd_8', label: 'Match 87' },
  { id: 88, a: 'D2', b: 'G2', label: 'Match 88' },
]

// Round of 16 pairings (winners of R32 matches)
export const R16_MATCHES = [
  { id: 89, a: 'W74', b: 'W77', label: 'R16 - Match 89' },
  { id: 90, a: 'W73', b: 'W75', label: 'R16 - Match 90' },
  { id: 91, a: 'W76', b: 'W78', label: 'R16 - Match 91' },
  { id: 92, a: 'W79', b: 'W80', label: 'R16 - Match 92' },
  { id: 93, a: 'W83', b: 'W84', label: 'R16 - Match 93' },
  { id: 94, a: 'W81', b: 'W82', label: 'R16 - Match 94' },
  { id: 95, a: 'W86', b: 'W88', label: 'R16 - Match 95' },
  { id: 96, a: 'W85', b: 'W87', label: 'R16 - Match 96' },
]

// Quarterfinals
export const QF_MATCHES = [
  { id: 97, a: 'W89', b: 'W90', label: 'QF 1' },
  { id: 98, a: 'W93', b: 'W94', label: 'QF 2' },
  { id: 99, a: 'W91', b: 'W92', label: 'QF 3' },
  { id: 100, a: 'W95', b: 'W96', label: 'QF 4' },
]

// Semifinals
export const SF_MATCHES = [
  { id: 101, a: 'W97', b: 'W98', label: 'SF 1' },
  { id: 102, a: 'W99', b: 'W100', label: 'SF 2' },
]

// Final
export const FINAL_MATCH = { id: 103, a: 'W101', b: 'W102', label: 'Final' }
