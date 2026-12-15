import type { ComponentMeta } from '../meta';

export const statTileMeta = {
  name: 'StatTile',
  category: 'atom',
  description:
    'A big number with a small label, used in a row of results or counters. The primary tile is filled yellow with a hard shadow, success and highlight are outlined in cyan or pink, and plain is a quiet dark card whose number takes the tone colour (the word bank counters).',
  spec: 'DESIGN.md §9.3, design/screens/Done.dc.html, design/screens/WordBank.dc.html',
  props: {
    variant:
      'primary (yellow fill), success (cyan outline), highlight (pink outline) or plain (dark card)',
    value: 'The number, as text (for example +140 or 88%)',
    label: 'The label under the number, already translated',
    tone: 'Colour of the number on a plain tile: primary, success, neutral or highlight; other variants ignore it',
    className: 'Extra classes; layout only',
  },
  variants: {
    primary: 'Yellow fill, dark text, hard shadow',
    success: 'Cyan outline and text',
    highlight: 'Pink outline and text',
    plain:
      'Card fill, no border or shadow, number in the tone colour, muted caption label',
  },
  states: ['default'],
  relationships: {
    composedOf: ['Text', 'HardShadow'],
    usedIn: ['Lesson done', 'Score', 'Stats', 'Word bank'],
  },
  tokens: {
    color: [
      'primary',
      'primary-foreground',
      'success',
      'highlight',
      'foreground',
      'card',
      'muted-foreground',
      'shadow',
    ],
    typography: ['display-num', 'label-sm', 'caption'],
    spacing: ['1', '2'],
  },
  accessibility: ['Plain text: the number is read, then its label'],
  aiHints: {
    useWhen: ['Showing 2 to 4 key results or counters side by side'],
    avoidWhen: ['Showing progress through steps: use the LessonStepper'],
    invalid: ['More than one primary tile in a row', 'Hard-coded labels'],
  },
} satisfies ComponentMeta;
