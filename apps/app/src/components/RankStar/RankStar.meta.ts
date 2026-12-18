import type { ComponentMeta } from '../meta';

export const rankStarMeta = {
  name: 'RankStar',
  category: 'atom',
  description:
    'The sheriff star of the app mark at a larger size, with the Roman numeral of the rank on its dark centre. It is the picture of the current rank on the Score card.',
  spec: 'DESIGN.md §9.3, design/screens/Score.dc.html',
  props: {
    numeral: 'The rank as a Roman numeral, for example II',
    accessibilityLabel: 'The name of the image, already translated: Rank 2',
  },
  states: ['default'],
  relationships: {
    pairsWith: ['LogoBadge', 'LessonStepper'],
    usedIn: ['ScoreScreen'],
  },
  tokens: {
    color: ['primary', 'background'],
    typography: ['label-sm'],
    spacing: ['16'],
  },
  accessibility: ['One image named by its label; the numeral is drawing only'],
  aiHints: {
    useWhen: ['Showing the rank of the person'],
    avoidWhen: ['The app mark in a header: use LogoBadge'],
    invalid: ['A numeral that does not match the rank in the label'],
  },
} satisfies ComponentMeta;
