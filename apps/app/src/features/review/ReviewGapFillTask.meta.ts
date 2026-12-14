import type { ComponentMeta } from '../../components/meta';

export const reviewGapFillTaskMeta = {
  name: 'ReviewGapFillTask',
  category: 'organism',
  description:
    'A review task for one word: its example sentence with a blank where the word goes. The person types the word into the field below, typed letters also show in the blank, and presses Check or Enter. After the check the blank and the field show right or wrong and, when wrong, the right word is written below the field. The typed text and the result belong to the route.',
  spec: 'plan.md step 4.2 (owner change 2026-12-10)',
  props: {
    before: 'The sentence before the blank',
    after: 'The sentence after the blank',
    answer: 'The right word',
    translation:
      'The sentence in the native language, shown under the sentence as help',
    typed: 'What the person has typed',
    result: 'correct or wrong once checked; missing before',
    onTypedChange: 'Called with the new text',
    onCheck: 'Called by the Check button and by Enter',
  },
  states: ['empty', 'typed', 'correct', 'wrong'],
  relationships: {
    composedOf: ['GapFill', 'AnswerField', 'Button', 'Text'],
    pairsWith: ['ReviewTaskScreen'],
    usedIn: ['/review/session'],
  },
  tokens: {
    color: ['foreground'],
    typography: ['body-sm'],
  },
  accessibility: [
    'The field has a translated name',
    'Check stays disabled while the field is empty',
    'The right word is written out after a wrong answer, not shown by colour',
  ],
  aiHints: {
    useWhen: ['Asking for one word of a sentence by typing'],
    avoidWhen: ['A gap fill of a lesson with options: use the GapFill screen'],
    invalid: [
      'Options to pick from: this task is typed',
      'Checking on every key press',
    ],
  },
} satisfies ComponentMeta;
