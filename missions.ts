export const missions = {
  intro: {
    name: 'Første signal',
    type: 'Introduksjon',
    text: 'Gjør to rolige bevegelser og aktiver øyas første energisignal.',
    steps: ['march', 'wings'],
    color: '#00c8ff',
  },
  strength: {
    name: 'Strength',
    type: 'Mission A',
    text: 'Bygg styrke og kroppskontroll med seks rolige øvelser.',
    steps: ['squat', 'push', 'row', 'bridge', 'curl', 'plank'],
    color: '#00c8ff',
  },
  combat: {
    name: 'Combat',
    type: 'Mission B',
    text: 'Beveg deg med lette steg og rolige kombinasjoner.',
    steps: ['box', 'knees', 'dodge', 'combo', 'feet', 'march'],
    color: '#ff7849',
  },
  titan: {
    name: 'Titan Challenge',
    type: 'Mission C',
    text: 'Kombiner styrke og bevegelse i Titan Territory.',
    steps: ['squat', 'box', 'row', 'push', 'knees', 'plank'],
    color: '#a38bff',
  },
  recovery: {
    name: 'Recovery',
    type: 'Mission D',
    text: 'Et frivillig, rolig oppdrag med marsj og balanse.',
    steps: ['march', 'wings', 'balance', 'calf', 'wings'],
    color: '#43d7a2',
  },
} as const
export type Mission = keyof typeof missions
