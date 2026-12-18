import type { ComponentMeta } from '../meta';

export const badgeTileMeta = {
  name: 'BadgeTile',
  category: 'atom',
  description:
    'One badge on the Score tab: a square with the badge icon and a hard shadow, the badge name, a progress bar and a progress line. An earned badge has a coloured square with its icon and a shadow, a full bar and "Earned". A badge not earned yet has a grey square with a lock and no shadow, a muted name and line, and a bar that shows how far the person is.',
  spec: 'DESIGN.md §9.3, design/screens/Score.dc.html',
  props: {
    label: 'The badge name, already translated',
    iconName:
      'The icon shown on the square when the badge is earned (flame, book, boss, trophy)',
    tone: 'The colour of the square when earned: chart-2 (cyan), chart-3 (pink) or chart-4 (article blue)',
    progressLabel:
      'The line under the bar, already translated: "3 of 7 days", or "Earned"',
    progressPercent: 'How full the bar is, 0 to 100; 100 once earned',
    isEarned: 'True once the badge was earned; it never goes back to false',
    accessibilityLabel:
      'The spoken name: the badge, whether it is earned, and its rule, already translated',
  },
  states: ['earned', 'not earned'],
  relationships: {
    composedOf: ['HardShadow', 'Icon', 'Text'],
    pairsWith: ['RankLadder'],
    usedIn: ['ScoreScreen'],
  },
  tokens: {
    color: [
      'card',
      'border',
      'muted',
      'foreground',
      'muted-foreground',
      'background',
      'chart-2',
      'chart-3',
      'chart-4',
    ],
    typography: ['label-sm', 'caption'],
    spacing: ['1', '2', '3', '4', '12'],
  },
  accessibility: [
    'One element with a label that says the badge, earned or not, and its rule',
    'Earned or not is also shown by the shadow and the label colour, not only by hue',
  ],
  aiHints: {
    useWhen: ['Showing a badge the person can earn'],
    avoidWhen: ['A button: the tile is not pressable'],
    invalid: [
      'Showing an earned badge as not earned',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
