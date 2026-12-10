const THEMES = [
  { bgStart: '#070B14', bgEnd: '#0F172A', glow: '#38BDF8', accent: '#38BDF8', pillBg: '#0C2D48', pillText: '#7DD3FC' },
  { bgStart: '#090714', bgEnd: '#17112B', glow: '#A78BFA', accent: '#A78BFA', pillBg: '#251B47', pillText: '#DDD6FE' },
  { bgStart: '#06110E', bgEnd: '#0D211B', glow: '#34D399', accent: '#34D399', pillBg: '#0E3127', pillText: '#6EE7B7' },
  { bgStart: '#120C06', bgEnd: '#21160B', glow: '#FBBF24', accent: '#FBBF24', pillBg: '#36230B', pillText: '#FDE68A' },
];

/**
 * Deterministically selects a dark theme palette from a seed string.
 */
export function pickTheme(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return THEMES[hash % THEMES.length];
}
