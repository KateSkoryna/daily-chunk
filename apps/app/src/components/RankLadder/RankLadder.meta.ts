import type { ComponentMeta } from '../meta';

export const rankLadderMeta = {
  name: 'RankLadder',
  category: 'molecule',
  description:
    'The list of all eight ranks, one row each: the lesson count where the rank starts, its name and a tag. The current rank is a yellow row with You, ranks already reached show a cyan check, the ones ahead show how many lessons are still to go.',
  spec: 'DESIGN.md §9.3, design/screens/Score.dc.html',
  props: {
    ranks:
      'Every rank in order: the lesson count it starts at and its name, already translated',
    lessonCount: 'How many lessons the person has finished',
  },
  states: ['first rank', 'middle rank', 'top rank'],
  relationships: {
    composedOf: ['Icon', 'Text'],
    pairsWith: ['RankStar', 'SectionLabel'],
    usedIn: ['ScoreScreen'],
  },
  tokens: {
    color: [
      'primary',
      'primary-foreground',
      'foreground',
      'muted-foreground',
      'ring',
      'border',
      'popover',
    ],
    typography: ['label-xs', 'ui', 'caption'],
    spacing: ['2', '2.5'],
  },
  accessibility: [
    'A list with one item per rank',
    'The current rank is said in words (You), the reached ones have a check with the label Earned, so colour is never the only signal',
  ],
  aiHints: {
    useWhen: ['Showing every rank and where the person stands'],
    avoidWhen: [
      'Showing only the current rank: use RankStar and the rank card',
    ],
    invalid: [
      'Ranks out of order',
      'Hard-coded names or tags: they come from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
