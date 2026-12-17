import type { ComponentMeta } from '../meta';

export const ringingBellMeta = {
  name: 'RingingBell',
  category: 'atom',
  description:
    'A filled cyan bell that swings a few times and pauses, to draw the eye to the Start link for a ready Boss round. Decoration only: the words next to it carry the meaning. With reduced motion it stays still.',
  spec: 'DESIGN.md §12 (icons), owner request 2026-12-17',
  props: {},
  states: ['ringing', 'still (reduced motion)'],
  relationships: {
    composedOf: ['Icon'],
    pairsWith: ['BossRoundProgress'],
    usedIn: ['BossRoundProgress'],
  },
  tokens: { color: ['ring'] },
  accessibility: [
    'Decorative, hidden from screen readers',
    'No motion with reduced motion',
  ],
  aiHints: {
    useWhen: ['Next to the text of a link that starts a ready Boss round'],
    avoidWhen: ['Anything that is not waiting for the user'],
    invalid: ['Using it as the only label of a control'],
  },
} satisfies ComponentMeta;
