import type { ComponentMeta } from '../meta';

export const answerFieldMeta = {
  name: 'AnswerField',
  category: 'molecule',
  description:
    'A single-line text input for a short typed answer, such as the missing word of a sentence, or a search term. It is controlled. Enter submits where there is something to submit. Once the answer is checked it is read-only and its border shows the result: green when right, pink when wrong. The result is also told in words by the screen around it, never by the border alone.',
  spec: 'DESIGN.md §9.2 (inputs), plan.md step 4.2',
  props: {
    value: 'The typed text',
    onChangeText: 'Called with the new text on every change',
    onSubmit:
      'Called when the person presses Enter on the keyboard; omitted for a search that filters as you type',
    status: 'open while typing; correct or wrong once checked',
    accessibilityLabel:
      'Names the field for a screen reader (there is no visible label), from i18n',
    placeholder: 'Hint shown while empty, already translated',
  },
  states: ['open', 'focused', 'correct', 'wrong'],
  relationships: {
    pairsWith: ['GapFill', 'Button'],
    alternatives: {
      Textarea: 'Several lines or a whole sentence is a textarea',
      OptionGrid: 'Picking from options is an option grid',
    },
    usedIn: ['Review gap fill', 'Word bank search'],
  },
  tokens: {
    color: [
      'field',
      'success',
      'highlight',
      'card',
      'foreground',
      'muted-foreground',
    ],
    typography: ['body'],
    other: ['touch'],
  },
  accessibility: [
    'The field has an accessibility label; the placeholder is not the label',
    'Right and wrong are never told by the border alone: the screen shows a check or cross with words',
    'The browser outline is off; the cyan border is the focus look',
  ],
  aiHints: {
    useWhen: ['Typing one short word or phrase', 'Searching a list'],
    avoidWhen: [
      'Typing a sentence: use Textarea',
      'Picking from options: use OptionGrid',
    ],
    invalid: ['No accessibility label', 'Showing the result by colour alone'],
  },
} satisfies ComponentMeta;
