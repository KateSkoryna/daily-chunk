import type { ComponentMeta } from '../meta';

export const livesMeta = {
  name: 'Lives',
  category: 'atom',
  description:
    'The lives left in a boss round: one small square for each life, filled pink for a life that is left and bordered for one that is lost.',
  spec: 'design/screens/Test.dc.html',
  props: {
    total: 'How many lives the round starts with',
    left: 'How many lives are left, from 0 to total',
    label:
      'The accessible name, already translated, with the numbers: "2 of 3 lives left"',
    className: 'Extra classes; layout only',
  },
  states: ['full', 'some lost', 'none left'],
  relationships: {
    usedIn: ['BossScreen'],
    pairsWith: ['LessonStepper'],
  },
  tokens: {
    color: ['highlight', 'border'],
    spacing: ['2', '4'],
  },
  accessibility: [
    'One image named by the label, which says how many lives are left in words; the squares alone are not read',
    'A lost life is shown by shape (a border without fill), not by colour alone',
  ],
  aiHints: {
    useWhen: ['Showing the lives left in a boss round'],
    avoidWhen: [
      'Showing progress through steps: use LessonStepper',
      'Showing a score: use a stat tile',
    ],
    invalid: [
      'More lives left than the total',
      'A hard-coded label: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
