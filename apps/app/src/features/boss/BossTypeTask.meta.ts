import type { ComponentMeta } from '../../components/meta';

export const bossTypeTaskMeta = {
  name: 'BossTypeTask',
  category: 'molecule',
  description:
    'Part A of the boss round: the translation is shown and the person types the German word, a noun with its article. The field turns cyan when right and pink when wrong, and is locked after the answer.',
  spec: 'plan.md step 4.6 (P4-3 part A)',
  props: {
    translation: 'The word in the native language, to translate',
    typed: 'The text in the field',
    status: 'Missing while typing; correct or wrong after the answer',
    onTypedChange: 'Called with the new text',
    onSubmit: 'Called when the person presses Done on the keyboard',
  },
  states: ['empty', 'typed', 'correct', 'wrong'],
  relationships: {
    composedOf: ['SectionLabel', 'AnswerField', 'Text'],
    pairsWith: ['BossScreen'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['border', 'field', 'success', 'highlight'],
    typography: ['label', 'reading'],
  },
  accessibility: [
    'The field is named from i18n',
    'Right and wrong are also told by the screen frame, not only by the border colour',
  ],
  aiHints: {
    useWhen: ['Typing a German word from its translation'],
    avoidWhen: ['Choosing between options: use BossPickTask'],
    invalid: ['Showing the German word in the prompt'],
  },
} satisfies ComponentMeta;
