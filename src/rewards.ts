import { characters, pets } from './characters'
export const thresholds = Array.from(
  { length: 30 },
  (_, i) => i * 87 + Math.round(1.25 * i * i),
)
const equipment: Record<number, string> = {
  2: 'Rekruttmerke',
  6: 'Ionhjelm',
  9: 'Koboltrustning',
  10: 'Titanmerke',
  13: 'Ionfelt',
  16: 'Seier: pulsbølge',
  19: 'Solrustning',
  22: 'Stjernehjelm',
  26: 'Seier: stjerneregn',
  28: 'Kometfelt',
}
export const pass = thresholds.map((_, i) => {
  const level = i + 1
  const skin = characters.find((c, j) => j > 2 && c[1] === level)
  const pet = pets.find((p) => p[1] === level)
  return {
    level,
    name: skin?.[0] ?? pet?.[0] ?? equipment[level] ?? '30 PowerCoins',
    kind: skin
      ? 'Skin'
      : pet
        ? 'Følgesvenn'
        : equipment[level]
          ? 'Utstyr'
          : 'PowerCoins',
  }
})
export const medals = [
  'First Mission',
  'Rookie Warrior',
  'Iron Will',
  'Power Starter',
  'Team Player',
  'Combat Master',
  'Explorer',
  'Titan Slayer',
  'Smart Recovery',
  'Season Champion',
  'Legendary Companion',
]
