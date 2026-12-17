import type { ComponentMeta } from '../meta';

export const resultLineMeta = {
  name: 'ResultLine',
  category: 'molecule',
  description:
    'One line that tells whether an answer was right: a cyan check or a pink cross, then what happened, in capital pixel letters. A screen reader announces it when it appears.',
  spec: 'DESIGN.md §9.3, plan.md steps 4.2 and 4.6',
  props: {
    status: 'correct (cyan check) or wrong (pink cross)',
    iconLabel: 'The accessible name of the icon, already translated',
    children: 'The text of the line, already translated',
  },
  variants: {
    correct: 'Cyan, with a check',
    wrong: 'Pink, with a cross',
  },
  states: ['correct', 'wrong'],
  relationships: {
    composedOf: ['Icon', 'Text'],
    usedIn: ['ReviewTaskScreen', 'BossScreen'],
    alternatives: {
      AnswerFeedback:
        'A boxed answer with the right sentence and its translation',
    },
  },
  tokens: {
    color: ['success', 'highlight'],
    typography: ['label'],
    spacing: ['2'],
  },
  accessibility: [
    'Right and wrong are told by a check or cross with a translated name and by the words, not by colour alone',
    'A status line in a polite live region, so a screen reader announces it',
  ],
  aiHints: {
    useWhen: ['Telling the result of one answer in one line'],
    avoidWhen: [
      'Showing the right answer in full with a translation: use AnswerFeedback',
    ],
    invalid: ['A hard-coded text or icon label: they come from i18n'],
  },
} satisfies ComponentMeta;
