import type { ComponentMeta } from '../../components/meta';

export const bossPickTaskMeta = {
  name: 'BossPickTask',
  category: 'molecule',
  description:
    'Part B of the boss round: the German word is shown and the person picks its translation out of three. Tapping an option answers; the grid then shows the result.',
  spec: 'plan.md step 4.6 (P4-3 part B)',
  props: {
    word: 'The German word, with its article for a noun',
    options: 'The translations to pick from, up to three',
    value: 'The picked option, or null',
    correctAnswer: 'Missing before the answer; the right translation after it',
    onSelect: 'Called with the tapped option',
  },
  states: ['idle', 'correct', 'wrong'],
  relationships: {
    composedOf: ['SectionLabel', 'OptionGrid', 'Text'],
    pairsWith: ['BossScreen'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['success', 'highlight', 'input'],
    typography: ['label', 'word-l', 'option'],
  },
  accessibility: [
    'The options are a radio group named from i18n',
    'The result is shown by a check or cross and a dashed border, not by colour alone',
  ],
  aiHints: {
    useWhen: ['Picking a translation for a German word'],
    avoidWhen: ['Typing an answer: use BossTypeTask'],
    invalid: ['More than three options'],
  },
} satisfies ComponentMeta;
