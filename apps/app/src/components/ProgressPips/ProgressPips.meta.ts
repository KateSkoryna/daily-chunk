import type { ComponentMeta } from '../meta';

export const progressPipsMeta = {
  name: 'ProgressPips',
  category: 'atom',
  description:
    'Five small upright bars that show how far a word has come in the review stages. Filled bars are cyan, the rest are dim. It is read as one picture with a spoken label, not as five items.',
  spec: 'DESIGN.md §9.3',
  props: {
    value: 'How many pips are filled, from 0 to 5',
    label:
      'The accessible name, already translated, for example Review stage 3 of 5',
    className: 'Extra classes; layout only',
  },
  states: ['empty', 'partly filled', 'full'],
  relationships: {
    pairsWith: ['Noun', 'SegmentedTabs'],
    usedIn: ['Word bank'],
    alternatives: {
      LessonStepper:
        'The tasks of a lesson, with a current step and tap targets',
      ItemDots: 'Jump between the items inside one task',
    },
  },
  tokens: {
    color: ['success', 'popover'],
    spacing: ['1', '2', '4'],
    other: ['segment'],
  },
  accessibility: [
    'One image named by label; the five bars are not read one by one',
    'The label says the stage in words, so the colour alone never carries the meaning',
  ],
  aiHints: {
    useWhen: ['Showing the review stage of a word in a list row'],
    avoidWhen: ['Showing progress that the person can tap or change'],
    invalid: [
      'A value below 0 or above 5',
      'A hard-coded label: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
