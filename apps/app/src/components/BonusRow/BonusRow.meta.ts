import type { ComponentMeta } from '../meta';

export const bonusRowMeta = {
  name: 'BonusRow',
  category: 'molecule',
  description: 'One XP bonus at the end of a lesson: its name and its value.',
  spec: 'DESIGN.md §9 BonusRow',
  props: {
    label: 'What the bonus is for, from i18n',
    value: 'The XP of the bonus, already formatted',
    tone: 'streak draws the row in the ring colour',
  },
  variants: {
    default: 'A section or lesson bonus',
    streak: 'The streak bonus',
  },
  states: ['default'],
  relationships: {
    composedOf: ['Text'],
    pairsWith: ['SheriffStar'],
    usedIn: ['SectionDoneScreen'],
  },
  tokens: {
    color: ['border', 'ring', 'card', 'foreground', 'primary'],
    typography: ['label', 'display-btn'],
    spacing: ['3', '4'],
  },
  accessibility: ['The value is text next to its name, never colour alone'],
  aiHints: {
    useWhen: ['Listing the XP bonuses of a finished lesson'],
    avoidWhen: ['A single number: use StatTile'],
    invalid: ['More than one streak row'],
  },
} satisfies ComponentMeta;
